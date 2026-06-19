import { Router, type IRouter } from "express";
import {
  GetMorphoMarketsQueryParams,
  GetMorphoMarketsResponse,
  GetMorphoMarketsStatsResponse,
  GetUserPositionsParams,
  GetUserPositionsResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const MORPHO_API_URL = "https://api.morpho.org/graphql";

const CHAIN_NAMES: Record<number, string> = {
  1: "Ethereum",
  8453: "Base",
  137: "Polygon",
  10: "Optimism",
  42161: "Arbitrum",
};

interface MorphoApiMarket {
  marketId: string;
  chain: { id: number };
  collateralAsset: { symbol: string; address: string } | null;
  loanAsset: { symbol: string; address: string };
  lltv: string;
  state: {
    supplyApy: number;
    borrowApy: number;
    utilization: number;
    supplyAssetsUsd: number;
    borrowAssetsUsd: number;
    liquidityAssetsUsd: number;
  } | null;
}

interface MorphoApiPosition {
  market: {
    marketId: string;
    collateralAsset: { symbol: string } | null;
    loanAsset: { symbol: string };
  };
  supplyAssets: string;
  supplyAssetsUsd: number;
  borrowAssets: string;
  borrowAssetsUsd: number;
  collateralAssets: string | null;
  collateralAssetsUsd: number | null;
  healthFactor: number | null;
}

async function fetchMorphoMarkets(): Promise<MorphoApiMarket[]> {
  const query = `
    query GetAllMarkets {
      markets(first: 500) {
        items {
          marketId
          chain {
            id
          }
          collateralAsset {
            symbol
            address
          }
          loanAsset {
            symbol
            address
          }
          lltv
          state {
            supplyApy
            borrowApy
            utilization
            supplyAssetsUsd
            borrowAssetsUsd
            liquidityAssetsUsd
          }
        }
      }
    }
  `;

  const response = await fetch(MORPHO_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error(`Morpho API returned ${response.status}`);
  }

  const json = (await response.json()) as {
    data?: { markets?: { items?: MorphoApiMarket[] } };
    errors?: unknown[];
  };

  if (json.errors) {
    throw new Error(`Morpho GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  return json.data?.markets?.items ?? [];
}

async function fetchUserPositions(address: string): Promise<MorphoApiPosition[]> {
  const query = `
    query GetUserPositions($address: String!) {
      userByAddress(address: $address) {
        marketPositions {
          market {
            marketId
            collateralAsset {
              symbol
            }
            loanAsset {
              symbol
            }
          }
          supplyAssets
          supplyAssetsUsd
          borrowAssets
          borrowAssetsUsd
          collateralAssets
          collateralAssetsUsd
          healthFactor
        }
      }
    }
  `;

  const response = await fetch(MORPHO_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { address } }),
  });

  if (!response.ok) {
    throw new Error(`Morpho API returned ${response.status}`);
  }

  const json = (await response.json()) as {
    data?: { userByAddress?: { marketPositions?: MorphoApiPosition[] } | null };
    errors?: unknown[];
  };

  if (json.errors) {
    throw new Error(`Morpho GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  return json.data?.userByAddress?.marketPositions ?? [];
}

router.get("/morpho/markets", async (req, res): Promise<void> => {
  const queryParse = GetMorphoMarketsQueryParams.safeParse(req.query);
  if (!queryParse.success) {
    res.status(400).json({ error: queryParse.error.message });
    return;
  }
  const { chainId, orderBy } = queryParse.data;

  try {
    let markets = await fetchMorphoMarkets();

    if (chainId != null) {
      markets = markets.filter((m) => m.chain.id === chainId);
    }

    const mapped = markets
      .filter((m) => m.collateralAsset != null && m.state != null)
      .map((m) => ({
        id: m.marketId,
        chainId: m.chain.id,
        chainName: CHAIN_NAMES[m.chain.id] ?? "Unknown",
        collateralSymbol: m.collateralAsset?.symbol ?? "Unknown",
        loanSymbol: m.loanAsset.symbol,
        collateralAddress: m.collateralAsset?.address ?? "",
        loanAddress: m.loanAsset.address,
        lltv: parseFloat(m.lltv) / 1e18,
        supplyApy: m.state?.supplyApy ?? 0,
        borrowApy: m.state?.borrowApy ?? 0,
        utilizationRate: m.state?.utilization ?? 0,
        totalSupplyUsd: (m.state?.supplyAssetsUsd ?? 0) + (m.state?.liquidityAssetsUsd ?? 0),
        totalBorrowUsd: m.state?.borrowAssetsUsd ?? 0,
        tvlUsd: (m.state?.supplyAssetsUsd ?? 0) + (m.state?.liquidityAssetsUsd ?? 0),
      }));

    if (orderBy === "apy") {
      mapped.sort((a, b) => b.supplyApy - a.supplyApy);
    } else if (orderBy === "tvl") {
      mapped.sort((a, b) => b.tvlUsd - a.tvlUsd);
    } else if (orderBy === "utilization") {
      mapped.sort((a, b) => b.utilizationRate - a.utilizationRate);
    } else {
      mapped.sort((a, b) => b.tvlUsd - a.tvlUsd);
    }

    res.json(GetMorphoMarketsResponse.parse(mapped));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch Morpho markets");
    res.status(502).json({ error: "Failed to fetch markets from Morpho API" });
  }
});

router.get("/morpho/markets/stats", async (req, res): Promise<void> => {
  try {
    const markets = await fetchMorphoMarkets();
    const filtered = markets.filter((m) => m.state != null);

    const totalTvlUsd = filtered.reduce(
      (sum, m) => sum + (m.state?.supplyAssetsUsd ?? 0) + (m.state?.liquidityAssetsUsd ?? 0),
      0
    );
    const totalSupplyUsd = filtered.reduce(
      (sum, m) => sum + (m.state?.supplyAssetsUsd ?? 0) + (m.state?.liquidityAssetsUsd ?? 0),
      0
    );
    const totalBorrowUsd = filtered.reduce(
      (sum, m) => sum + (m.state?.borrowAssetsUsd ?? 0),
      0
    );
    const avgSupplyApy =
      filtered.length > 0
        ? filtered.reduce((sum, m) => sum + (m.state?.supplyApy ?? 0), 0) / filtered.length
        : 0;
    const avgUtilizationRate =
      filtered.length > 0
        ? filtered.reduce((sum, m) => sum + (m.state?.utilization ?? 0), 0) / filtered.length
        : 0;

    const chainMap = new Map<number, { chainName: string; count: number; tvl: number }>();
    for (const m of filtered) {
      const cid = m.chain.id;
      const existing = chainMap.get(cid) ?? {
        chainName: CHAIN_NAMES[cid] ?? "Unknown",
        count: 0,
        tvl: 0,
      };
      existing.count += 1;
      existing.tvl += (m.state?.supplyAssetsUsd ?? 0) + (m.state?.liquidityAssetsUsd ?? 0);
      chainMap.set(cid, existing);
    }

    const chainBreakdown = Array.from(chainMap.entries()).map(([chainId, v]) => ({
      chainId,
      chainName: v.chainName,
      marketCount: v.count,
      tvlUsd: v.tvl,
    }));

    const stats = {
      totalMarketsCount: filtered.length,
      totalTvlUsd,
      totalSupplyUsd,
      totalBorrowUsd,
      avgSupplyApy,
      avgUtilizationRate,
      chainBreakdown,
    };

    res.json(GetMorphoMarketsStatsResponse.parse(stats));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch Morpho stats");
    res.status(502).json({ error: "Failed to fetch stats from Morpho API" });
  }
});

router.get("/morpho/positions/:address", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.address)
    ? req.params.address[0]
    : req.params.address;

  const paramParse = GetUserPositionsParams.safeParse({ address: raw });
  if (!paramParse.success) {
    res.status(400).json({ error: paramParse.error.message });
    return;
  }

  try {
    const positions = await fetchUserPositions(paramParse.data.address);

    const mapped = positions
      .filter(
        (p) =>
          p.supplyAssetsUsd > 0 ||
          p.borrowAssetsUsd > 0 ||
          (p.collateralAssetsUsd ?? 0) > 0
      )
      .map((p) => ({
        marketId: p.market.marketId,
        collateralSymbol: p.market.collateralAsset?.symbol ?? "N/A",
        loanSymbol: p.market.loanAsset.symbol,
        supplyAssets: p.supplyAssets,
        supplyAssetsUsd: p.supplyAssetsUsd,
        borrowAssets: p.borrowAssets,
        borrowAssetsUsd: p.borrowAssetsUsd,
        healthFactor: p.healthFactor,
        collateralAssets: p.collateralAssets,
        collateralAssetsUsd: p.collateralAssetsUsd,
      }));

    res.json(GetUserPositionsResponse.parse(mapped));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch user positions");
    res.status(502).json({ error: "Failed to fetch positions from Morpho API" });
  }
});

logger.info("Morpho routes registered");

export default router;
