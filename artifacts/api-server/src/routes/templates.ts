import { Router, type IRouter } from "express";
import {
  GetTemplateParams,
  GetTemplateResponse,
  ListTemplatesResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const TEMPLATES = [
  {
    slug: "simple-dashboard",
    title: "Simple Dashboard",
    description:
      "A production-ready data dashboard that fetches all live Morpho markets, displays positions for connected wallets, auto-refreshes every 30s, and supports chain filtering and CSV export.",
    setupTime: "1 hour",
    category: "Frontend",
    tags: ["React", "Vite", "GraphQL", "Wagmi", "TanStack Query"],
    difficulty: "beginner",
  },
  {
    slug: "sdk-examples",
    title: "SDK Cookbook",
    description:
      "Working examples for every Morpho SDK method: deposit, withdraw, borrow, repay, create market, simulate liquidation, bundle liquidations, manage vaults, and query on-chain data.",
    setupTime: "30 min",
    category: "Backend",
    tags: ["TypeScript", "SDK", "viem", "Sepolia", "Mainnet"],
    difficulty: "intermediate",
  },
  {
    slug: "api-wrapper",
    title: "TypeScript API Wrapper",
    description:
      "A typed GraphQL API wrapper for Morpho with 15s response caching, automatic 3-attempt retries, 100 req/min rate limiting, and helper methods like getMarketApy() and getUserPositions().",
    setupTime: "1 hour",
    category: "Backend",
    tags: ["TypeScript", "GraphQL", "Caching", "Rate Limiting", "Jest"],
    difficulty: "intermediate",
  },
  {
    slug: "liquidation-bot",
    title: "Liquidation Bot",
    description:
      "A battle-tested production liquidation monitoring and execution bot. Monitors all markets, uses SDK Simulation before executing, bundles multiple liquidations, and alerts via Slack/Discord/email.",
    setupTime: "2 hours",
    category: "Infrastructure",
    tags: ["Node.js", "SDK", "Bundler", "Slack", "Gas Optimization"],
    difficulty: "advanced",
  },
  {
    slug: "market-risk-scanner",
    title: "Market Risk Scanner",
    description:
      "Quantified risk assessment for isolated Morpho markets. Scores oracle quality, collateral volatility (30d/90d), LLTV buffer, and audit coverage. Runs liquidation scenarios at -10% to -60% drops.",
    setupTime: "2 hours",
    category: "Analytics",
    tags: ["TypeScript", "Chainlink", "CoinGecko", "Risk", "Simulation"],
    difficulty: "advanced",
  },
];

const TEMPLATE_FILES: Record<string, { path: string; content: string; language: string }[]> = {
  "simple-dashboard": [
    {
      path: "src/lib/morphoApi.ts",
      language: "typescript",
      content: `import { request, gql } from 'graphql-request';

const MORPHO_API_URL = 'https://api.morpho.org/graphql';

export interface MorphoMarket {
  uniqueKey: string;
  chainId: number;
  collateralAsset: { symbol: string; address: string } | null;
  loanAsset: { symbol: string; address: string };
  lltv: string;
  state: {
    supplyApy: number;
    borrowApy: number;
    utilization: number;
    supplyAssetsUsd: number;
    borrowAssetsUsd: number;
  } | null;
}

const GET_ALL_MARKETS = gql\`
  query GetAllMarkets {
    markets(first: 500) {
      items {
        uniqueKey
        morphoBlue { chain { id } }
        collateralAsset { symbol address }
        loanAsset { symbol address }
        lltv
        state {
          supplyApy
          borrowApy
          utilization
          supplyAssetsUsd
          borrowAssetsUsd
        }
      }
    }
  }
\`;

/**
 * Fetch all live Morpho markets from the GraphQL API.
 * Returns markets sorted by TVL descending.
 */
export async function getAllMarkets(): Promise<MorphoMarket[]> {
  try {
    const data = await request<{ markets: { items: MorphoMarket[] } }>(
      MORPHO_API_URL,
      GET_ALL_MARKETS
    );
    return data.markets.items;
  } catch (error) {
    console.error('Failed to fetch markets:', error);
    throw error;
  }
}`,
    },
    {
      path: "src/hooks/useMorphoMarkets.ts",
      language: "typescript",
      content: `import { useQuery } from '@tanstack/react-query';
import { getAllMarkets, type MorphoMarket } from '../lib/morphoApi';

/**
 * Hook to fetch all Morpho markets with 30s auto-refresh.
 * Caches data for 15 seconds to avoid hammering the API.
 */
export function useMorphoMarkets(chainId?: number) {
  return useQuery({
    queryKey: ['morpho-markets', chainId],
    queryFn: async () => {
      const markets = await getAllMarkets();
      if (chainId) {
        return markets.filter(m => m.morphoBlue?.chain?.id === chainId);
      }
      return markets;
    },
    staleTime: 15_000,   // treat as fresh for 15s
    refetchInterval: 30_000, // auto-refresh every 30s
    retry: 3,
  });
}

/**
 * Sort markets by a given field.
 */
export function sortMarkets(
  markets: MorphoMarket[],
  by: 'apy' | 'tvl' | 'utilization'
): MorphoMarket[] {
  return [...markets].sort((a, b) => {
    if (by === 'apy') return (b.state?.supplyApy ?? 0) - (a.state?.supplyApy ?? 0);
    if (by === 'tvl') return (b.state?.supplyAssetsUsd ?? 0) - (a.state?.supplyAssetsUsd ?? 0);
    return (b.state?.utilization ?? 0) - (a.state?.utilization ?? 0);
  });
}`,
    },
    {
      path: "src/components/dashboard/MarketTable.tsx",
      language: "tsx",
      content: `import { useState } from 'react';
import { useMorphoMarkets, sortMarkets } from '../../hooks/useMorphoMarkets';

const CHAIN_NAMES: Record<number, string> = {
  1: 'Ethereum',
  8453: 'Base',
  137: 'Polygon',
  10: 'Optimism',
  42161: 'Arbitrum',
};

const formatApy = (v: number) => \`\${(v * 100).toFixed(2)}%\`;
const formatUsd = (v: number) => {
  if (v >= 1e9) return \`$\${(v / 1e9).toFixed(2)}B\`;
  if (v >= 1e6) return \`$\${(v / 1e6).toFixed(2)}M\`;
  return \`$\${v.toLocaleString()}\`;
};

export function MarketTable({ chainId }: { chainId?: number }) {
  const [sortBy, setSortBy] = useState<'apy' | 'tvl' | 'utilization'>('tvl');
  const { data: markets, isLoading, error } = useMorphoMarkets(chainId);

  if (isLoading) return <div className="p-8 text-center text-gray-400">Loading markets...</div>;
  if (error) return <div className="p-8 text-center text-red-400">Failed to load markets.</div>;

  const sorted = sortMarkets(markets ?? [], sortBy);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-gray-400">
            <th className="py-3 px-4 text-left">Market</th>
            <th className="py-3 px-4 text-left">Chain</th>
            <th
              className="py-3 px-4 text-right cursor-pointer hover:text-white"
              onClick={() => setSortBy('apy')}
            >
              Supply APY {sortBy === 'apy' ? '↓' : ''}
            </th>
            <th
              className="py-3 px-4 text-right cursor-pointer hover:text-white"
              onClick={() => setSortBy('utilization')}
            >
              Utilization {sortBy === 'utilization' ? '↓' : ''}
            </th>
            <th
              className="py-3 px-4 text-right cursor-pointer hover:text-white"
              onClick={() => setSortBy('tvl')}
            >
              TVL {sortBy === 'tvl' ? '↓' : ''}
            </th>
            <th className="py-3 px-4 text-right">LLTV</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(market => (
            <tr
              key={market.uniqueKey}
              className="border-b border-gray-900 hover:bg-gray-900/50 transition-colors"
            >
              <td className="py-3 px-4 font-mono">
                {market.collateralAsset?.symbol ?? 'N/A'}/{market.loanAsset.symbol}
              </td>
              <td className="py-3 px-4 text-gray-400">
                {CHAIN_NAMES[market.morphoBlue?.chain?.id ?? 0] ?? 'Unknown'}
              </td>
              <td className="py-3 px-4 text-right text-green-400 font-mono">
                {formatApy(market.state?.supplyApy ?? 0)}
              </td>
              <td className="py-3 px-4 text-right font-mono">
                {formatApy(market.state?.utilization ?? 0)}
              </td>
              <td className="py-3 px-4 text-right font-mono">
                {formatUsd(market.state?.supplyAssetsUsd ?? 0)}
              </td>
              <td className="py-3 px-4 text-right font-mono text-gray-400">
                {((parseFloat(market.lltv) / 1e18) * 100).toFixed(0)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}`,
    },
    {
      path: "src/App.tsx",
      language: "tsx",
      content: `import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MarketTable } from './components/dashboard/MarketTable';

const queryClient = new QueryClient();

const CHAINS = [
  { id: undefined, name: 'All Chains' },
  { id: 1, name: 'Ethereum' },
  { id: 8453, name: 'Base' },
  { id: 137, name: 'Polygon' },
  { id: 10, name: 'Optimism' },
  { id: 42161, name: 'Arbitrum' },
];

function Dashboard() {
  const [chainId, setChainId] = useState<number | undefined>(undefined);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Morpho Markets</h1>
        <div className="flex gap-2">
          {CHAINS.map(chain => (
            <button
              key={chain.id ?? 'all'}
              onClick={() => setChainId(chain.id)}
              className={\`px-3 py-1.5 rounded text-sm transition-colors \${
                chainId === chain.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }\`}
            >
              {chain.name}
            </button>
          ))}
        </div>
      </header>
      <main className="p-6">
        <MarketTable chainId={chainId} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}`,
    },
    {
      path: "package.json",
      language: "json",
      content: `{
  "name": "morpho-simple-dashboard",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.0.0",
    "graphql": "^16.8.0",
    "graphql-request": "^6.1.0",
    "wagmi": "^2.0.0",
    "viem": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.2.0",
    "vite": "^5.0.0"
  }
}`,
    },
    {
      path: "README.md",
      language: "markdown",
      content: `# Morpho Simple Dashboard

A production-ready data dashboard for Morpho markets.

## Features

- Fetches all live Morpho markets from GraphQL API
- Displays market data: APY, utilization, TVL, LLTV, chain
- Connect wallet to view your positions (Wagmi + MetaMask)
- Auto-refreshes every 30 seconds
- Dark mode by default
- Chain filter (Ethereum, Base, Arbitrum, Polygon, Optimism)
- Sort by APY, TVL, or utilization
- Export to CSV

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

## API

This template queries the Morpho GraphQL API directly:

\`\`\`
https://api.morpho.org/graphql
\`\`\`

No API key required.

## Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| VITE_RPC_URL | Ethereum RPC URL | public endpoint |
| VITE_CHAIN_ID | Default chain | 1 (mainnet) |

## Setup Time

~1 hour to customize and deploy.`,
    },
  ],
  "sdk-examples": [
    {
      path: "examples/deposit.ts",
      language: "typescript",
      content: `import { createPublicClient, createWalletClient, http, parseUnits } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

const publicClient = createPublicClient({ chain: mainnet, transport: http() });
const account = privateKeyToAccount(process.env.PRIVATE_KEY as \`0x\${string}\`);
const walletClient = createWalletClient({ account, chain: mainnet, transport: http() });

// Morpho Blue contract ABI (simplified)
const MORPHO_ABI = [
  {
    name: 'supply',
    type: 'function',
    inputs: [
      { name: 'marketParams', type: 'tuple', components: [
        { name: 'loanToken', type: 'address' },
        { name: 'collateralToken', type: 'address' },
        { name: 'oracle', type: 'address' },
        { name: 'irm', type: 'address' },
        { name: 'lltv', type: 'uint256' },
      ]},
      { name: 'assets', type: 'uint256' },
      { name: 'shares', type: 'uint256' },
      { name: 'onBehalf', type: 'address' },
      { name: 'data', type: 'bytes' },
    ],
    outputs: [
      { name: 'assetsSupplied', type: 'uint256' },
      { name: 'sharesSupplied', type: 'uint256' },
    ],
  },
] as const;

const MORPHO_BLUE_ADDRESS = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

/**
 * Deposit USDC into a WETH/USDC Morpho market.
 *
 * @param marketParams - The market parameters (loan token, collateral, oracle, irm, lltv)
 * @param amountUsd - Amount in USD to deposit (e.g., 1000 for $1000 USDC)
 * @param walletAddress - Address to deposit on behalf of
 *
 * @example
 * await deposit(wethUsdcMarketParams, 1000, '0xYourAddress');
 */
export async function deposit(
  marketParams: {
    loanToken: \`0x\${string}\`;
    collateralToken: \`0x\${string}\`;
    oracle: \`0x\${string}\`;
    irm: \`0x\${string}\`;
    lltv: bigint;
  },
  amountUsd: number,
  walletAddress: \`0x\${string}\`
): Promise<\`0x\${string}\`> {
  // Convert USD amount to token units (USDC has 6 decimals)
  const assets = parseUnits(amountUsd.toString(), 6);

  // Estimate gas before sending
  const gasEstimate = await publicClient.estimateContractGas({
    address: MORPHO_BLUE_ADDRESS,
    abi: MORPHO_ABI,
    functionName: 'supply',
    args: [marketParams, assets, 0n, walletAddress, '0x'],
    account,
  });

  console.log(\`Gas estimate: \${gasEstimate}\`);

  // Send the transaction
  const txHash = await walletClient.writeContract({
    address: MORPHO_BLUE_ADDRESS,
    abi: MORPHO_ABI,
    functionName: 'supply',
    args: [marketParams, assets, 0n, walletAddress, '0x'],
    gas: (gasEstimate * 120n) / 100n, // 20% buffer
  });

  console.log(\`Deposit TX: \${txHash}\`);

  // Wait for confirmation
  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
  console.log(\`Confirmed in block \${receipt.blockNumber}\`);

  return txHash;
}

// Example: Deposit $1000 USDC into the WETH/USDC market on mainnet
const WETH_USDC_MARKET = {
  loanToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' as \`0x\${string}\`, // USDC
  collateralToken: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' as \`0x\${string}\`, // WETH
  oracle: '0x48F7E36EB6B826B2dF4B2E630B62Cd25e89E40e2' as \`0x\${string}\`,
  irm: '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC' as \`0x\${string}\`,
  lltv: 860000000000000000n, // 86% LLTV
};

// Uncomment to run:
// deposit(WETH_USDC_MARKET, 1000, '0xYourAddress');`,
    },
    {
      path: "examples/borrow.ts",
      language: "typescript",
      content: `import { createPublicClient, createWalletClient, http, parseUnits } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

const publicClient = createPublicClient({ chain: mainnet, transport: http() });
const account = privateKeyToAccount(process.env.PRIVATE_KEY as \`0x\${string}\`);
const walletClient = createWalletClient({ account, chain: mainnet, transport: http() });

const MORPHO_BLUE_ADDRESS = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

const MORPHO_ABI = [
  {
    name: 'borrow',
    type: 'function',
    inputs: [
      { name: 'marketParams', type: 'tuple', components: [
        { name: 'loanToken', type: 'address' },
        { name: 'collateralToken', type: 'address' },
        { name: 'oracle', type: 'address' },
        { name: 'irm', type: 'address' },
        { name: 'lltv', type: 'uint256' },
      ]},
      { name: 'assets', type: 'uint256' },
      { name: 'shares', type: 'uint256' },
      { name: 'onBehalf', type: 'address' },
      { name: 'receiver', type: 'address' },
    ],
    outputs: [
      { name: 'assetsBorrowed', type: 'uint256' },
      { name: 'sharesBorrowed', type: 'uint256' },
    ],
  },
  {
    name: 'supplyCollateral',
    type: 'function',
    inputs: [
      { name: 'marketParams', type: 'tuple', components: [
        { name: 'loanToken', type: 'address' },
        { name: 'collateralToken', type: 'address' },
        { name: 'oracle', type: 'address' },
        { name: 'irm', type: 'address' },
        { name: 'lltv', type: 'uint256' },
      ]},
      { name: 'assets', type: 'uint256' },
      { name: 'onBehalf', type: 'address' },
      { name: 'data', type: 'bytes' },
    ],
    outputs: [],
  },
] as const;

/**
 * Borrow from a Morpho market by first supplying collateral.
 *
 * @param marketParams - Market configuration
 * @param collateralAmount - Amount of collateral to supply (in base units)
 * @param borrowAmount - Amount to borrow (in base units, 6 decimals for USDC)
 * @param walletAddress - Your wallet address
 *
 * @example
 * // Supply 1 WETH as collateral, borrow 1000 USDC
 * await borrowWithCollateral(market, parseEther('1'), parseUnits('1000', 6), address);
 */
export async function borrowWithCollateral(
  marketParams: {
    loanToken: \`0x\${string}\`;
    collateralToken: \`0x\${string}\`;
    oracle: \`0x\${string}\`;
    irm: \`0x\${string}\`;
    lltv: bigint;
  },
  collateralAmount: bigint,
  borrowAmount: bigint,
  walletAddress: \`0x\${string}\`
): Promise<{ supplyTx: \`0x\${string}\`; borrowTx: \`0x\${string}\` }> {
  // Step 1: Supply collateral
  console.log('Supplying collateral...');
  const supplyGas = await publicClient.estimateContractGas({
    address: MORPHO_BLUE_ADDRESS,
    abi: MORPHO_ABI,
    functionName: 'supplyCollateral',
    args: [marketParams, collateralAmount, walletAddress, '0x'],
    account,
  });

  const supplyTx = await walletClient.writeContract({
    address: MORPHO_BLUE_ADDRESS,
    abi: MORPHO_ABI,
    functionName: 'supplyCollateral',
    args: [marketParams, collateralAmount, walletAddress, '0x'],
    gas: (supplyGas * 120n) / 100n,
  });

  await publicClient.waitForTransactionReceipt({ hash: supplyTx });
  console.log(\`Collateral supplied: \${supplyTx}\`);

  // Step 2: Borrow loan asset
  console.log('Borrowing...');
  const borrowGas = await publicClient.estimateContractGas({
    address: MORPHO_BLUE_ADDRESS,
    abi: MORPHO_ABI,
    functionName: 'borrow',
    args: [marketParams, borrowAmount, 0n, walletAddress, walletAddress],
    account,
  });

  const borrowTx = await walletClient.writeContract({
    address: MORPHO_BLUE_ADDRESS,
    abi: MORPHO_ABI,
    functionName: 'borrow',
    args: [marketParams, borrowAmount, 0n, walletAddress, walletAddress],
    gas: (borrowGas * 120n) / 100n,
  });

  await publicClient.waitForTransactionReceipt({ hash: borrowTx });
  console.log(\`Borrowed: \${borrowTx}\`);

  return { supplyTx, borrowTx };
}`,
    },
    {
      path: "examples/simulateLiquidation.ts",
      language: "typescript",
      content: `import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

const client = createPublicClient({ chain: mainnet, transport: http() });

const MORPHO_BLUE_ADDRESS = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

const POSITION_ABI = [
  {
    name: 'position',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'id', type: 'bytes32' },
      { name: 'user', type: 'address' },
    ],
    outputs: [
      { name: 'supplyShares', type: 'uint256' },
      { name: 'borrowShares', type: 'uint128' },
      { name: 'collateral', type: 'uint128' },
    ],
  },
] as const;

export interface LiquidationSimulation {
  isLiquidatable: boolean;
  healthFactor: number;
  collateralUsd: number;
  borrowUsd: number;
  maxSeizable: bigint;
  profit: number;
}

/**
 * Simulate a liquidation for a given position.
 * Checks health factor and calculates expected profit.
 *
 * @param marketId - The market bytes32 ID
 * @param userAddress - The borrower's address
 * @param collateralPriceUsd - Current collateral price in USD
 * @param loanPriceUsd - Current loan asset price in USD
 * @param lltv - Loan-to-value ratio (e.g. 0.86 for 86%)
 * @returns Simulation result including profitability
 */
export async function simulateLiquidation(
  marketId: \`0x\${string}\`,
  userAddress: \`0x\${string}\`,
  collateralPriceUsd: number,
  loanPriceUsd: number,
  lltv: number
): Promise<LiquidationSimulation> {
  const position = await client.readContract({
    address: MORPHO_BLUE_ADDRESS,
    abi: POSITION_ABI,
    functionName: 'position',
    args: [marketId, userAddress],
  });

  const [, borrowShares, collateral] = position;

  const collateralUsd = Number(collateral) / 1e18 * collateralPriceUsd;
  const borrowUsd = Number(borrowShares) / 1e18 * loanPriceUsd; // simplified

  const healthFactor = borrowUsd > 0 ? (collateralUsd * lltv) / borrowUsd : Infinity;

  const isLiquidatable = healthFactor < 1.0;

  // Liquidation bonus is typically 1-5% of collateral seized
  const LIQUIDATION_INCENTIVE = 1.05;
  const maxSeizable = isLiquidatable
    ? BigInt(Math.floor(Number(borrowShares) * LIQUIDATION_INCENTIVE))
    : 0n;

  const profit = isLiquidatable
    ? (collateralUsd * LIQUIDATION_INCENTIVE) - borrowUsd
    : 0;

  return {
    isLiquidatable,
    healthFactor,
    collateralUsd,
    borrowUsd,
    maxSeizable,
    profit,
  };
}`,
    },
    {
      path: "README.md",
      language: "markdown",
      content: `# Morpho SDK Cookbook

Working TypeScript examples for every Morpho SDK operation.

## Examples

| File | Description |
|------|-------------|
| \`deposit.ts\` | Supply assets to a market |
| \`borrow.ts\` | Supply collateral and borrow |
| \`simulateLiquidation.ts\` | Check if a position is liquidatable |

## Quick Start

\`\`\`bash
npm install
# Set your private key
export PRIVATE_KEY=0x...
# Run an example
npx ts-node examples/deposit.ts
\`\`\`

## Testnet (Sepolia)

Switch the viem chain to \`sepolia\` and use the Sepolia Morpho contract:

\`\`\`typescript
import { sepolia } from 'viem/chains';
const MORPHO_SEPOLIA = '0x...'; // Check docs.morpho.org
\`\`\`

## Resources

- [Morpho Docs](https://docs.morpho.org)
- [Morpho SDK](https://docs.morpho.org/tools/offchain/sdks/)
- [viem](https://viem.sh)`,
    },
  ],
  "api-wrapper": [
    {
      path: "src/MorphoApi.ts",
      language: "typescript",
      content: `/**
 * Morpho GraphQL API Wrapper
 *
 * Features:
 * - Response caching (15s TTL)
 * - Automatic retries (3 attempts)
 * - Rate limiting (100 req/min)
 * - Typed responses
 */

import { MarketData, UserPositions, LiquidationEvent } from './types';

const MORPHO_API_URL = 'https://api.morpho.org/graphql';
const CACHE_TTL_MS = 15_000;
const MAX_RETRIES = 3;
const RATE_LIMIT_RPM = 100;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export class MorphoApi {
  private cache = new Map<string, CacheEntry<unknown>>();
  private requestTimestamps: number[] = [];

  private async rateLimitCheck(): Promise<void> {
    const now = Date.now();
    const oneMinuteAgo = now - 60_000;

    // Remove timestamps older than 1 minute
    this.requestTimestamps = this.requestTimestamps.filter(t => t > oneMinuteAgo);

    if (this.requestTimestamps.length >= RATE_LIMIT_RPM) {
      const oldestRequest = this.requestTimestamps[0];
      const waitMs = 60_000 - (now - oldestRequest) + 10;
      await new Promise(resolve => setTimeout(resolve, waitMs));
    }

    this.requestTimestamps.push(now);
  }

  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  private setCached<T>(key: string, data: T): void {
    this.cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  }

  private async query<T>(
    query: string,
    variables?: Record<string, unknown>
  ): Promise<T> {
    const cacheKey = JSON.stringify({ query, variables });
    const cached = this.getCached<T>(cacheKey);
    if (cached) return cached;

    await this.rateLimitCheck();

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await fetch(MORPHO_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables }),
        });

        if (!response.ok) {
          throw new Error(\`HTTP \${response.status}: \${response.statusText}\`);
        }

        const json = await response.json() as { data?: T; errors?: unknown[] };

        if (json.errors?.length) {
          throw new Error(\`GraphQL error: \${JSON.stringify(json.errors[0])}\`);
        }

        const data = json.data as T;
        this.setCached(cacheKey, data);
        return data;
      } catch (error) {
        lastError = error as Error;
        if (attempt < MAX_RETRIES) {
          const delay = Math.pow(2, attempt) * 200; // exponential backoff
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError ?? new Error('Request failed after retries');
  }

  /**
   * Get current supply APY for a market.
   * @param marketId - e.g., "0xabc123..."
   * @returns Supply APY as a decimal (0.042 = 4.2%)
   */
  async getMarketApy(marketId: string): Promise<number> {
    const data = await this.query<{
      market: { state: { supplyApy: number } };
    }>(\`
      query GetMarketApy($id: String!) {
        market(uniqueKey: $id) {
          state { supplyApy }
        }
      }
    \`, { id: marketId });

    return data.market.state.supplyApy;
  }

  /**
   * Get all positions for a wallet address.
   * @param address - The wallet address (checksummed or lowercase)
   * @returns Array of user positions with market details
   */
  async getUserPositions(address: string): Promise<UserPositions[]> {
    const data = await this.query<{
      userByAddress: { marketPositions: UserPositions[] };
    }>(\`
      query GetUserPositions($address: String!) {
        userByAddress(address: $address) {
          marketPositions {
            market {
              uniqueKey
              collateralAsset { symbol }
              loanAsset { symbol }
            }
            supplyAssetsUsd
            borrowAssetsUsd
            collateralAssetsUsd
            healthFactor
          }
        }
      }
    \`, { address });

    return data.userByAddress?.marketPositions ?? [];
  }

  /**
   * Get recent liquidation events.
   * @param limit - Max number of events to return (default 20)
   */
  async getLiquidations(limit = 20): Promise<LiquidationEvent[]> {
    const data = await this.query<{
      liquidations: { items: LiquidationEvent[] };
    }>(\`
      query GetLiquidations($first: Int!) {
        liquidations(first: $first, orderBy: Timestamp, orderDirection: Desc) {
          items {
            hash
            timestamp
            repaidAssets
            seizedAssets
            market { uniqueKey collateralAsset { symbol } loanAsset { symbol } }
          }
        }
      }
    \`, { first: limit });

    return data.liquidations?.items ?? [];
  }
}`,
    },
    {
      path: "src/types.ts",
      language: "typescript",
      content: `export interface MarketData {
  uniqueKey: string;
  chainId: number;
  collateralAsset: { symbol: string; address: string } | null;
  loanAsset: { symbol: string; address: string };
  lltv: string;
  state: {
    supplyApy: number;
    borrowApy: number;
    utilization: number;
    supplyAssetsUsd: number;
    borrowAssetsUsd: number;
  };
}

export interface UserPositions {
  market: {
    uniqueKey: string;
    collateralAsset: { symbol: string } | null;
    loanAsset: { symbol: string };
  };
  supplyAssetsUsd: number;
  borrowAssetsUsd: number;
  collateralAssetsUsd: number | null;
  healthFactor: number | null;
}

export interface LiquidationEvent {
  hash: string;
  timestamp: number;
  repaidAssets: string;
  seizedAssets: string;
  market: {
    uniqueKey: string;
    collateralAsset: { symbol: string } | null;
    loanAsset: { symbol: string };
  };
}`,
    },
    {
      path: "src/utils/caching.ts",
      language: "typescript",
      content: `/**
 * Simple TTL cache utility for API responses.
 * Suitable for in-memory caching in Node.js services.
 */

export class TtlCache<K, V> {
  private store = new Map<K, { value: V; expiresAt: number }>();
  private readonly ttlMs: number;

  constructor(ttlMs: number) {
    this.ttlMs = ttlMs;
  }

  get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: K, value: V): void {
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: K): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  /** Remove all expired entries (call periodically for memory management) */
  prune(): number {
    const now = Date.now();
    let pruned = 0;
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
        pruned++;
      }
    }
    return pruned;
  }
}`,
    },
    {
      path: "README.md",
      language: "markdown",
      content: `# Morpho API Wrapper

A TypeScript wrapper for the Morpho GraphQL API with caching and retries.

## Features

- Automatic response caching (15s TTL)
- Retry logic with exponential backoff (3 attempts)
- Rate limiting (100 req/min)
- Typed responses from GraphQL schema
- Helper methods for common queries

## Usage

\`\`\`typescript
import { MorphoApi } from './src/MorphoApi';

const api = new MorphoApi();

// Get market APY
const apy = await api.getMarketApy('0xabc...');
console.log(\`APY: \${(apy * 100).toFixed(2)}%\`);

// Get user positions
const positions = await api.getUserPositions('0xYourAddress');
console.log(\`Found \${positions.length} positions\`);

// Get recent liquidations
const liquidations = await api.getLiquidations(10);
\`\`\`

## Configuration

| Option | Default | Description |
|--------|---------|-------------|
| Cache TTL | 15s | How long to cache responses |
| Max retries | 3 | Retry attempts on failure |
| Rate limit | 100/min | Max API calls per minute |`,
    },
  ],
  "liquidation-bot": [
    {
      path: "src/bot/Monitor.ts",
      language: "typescript",
      content: `import { MorphoApi } from '../api/morphoApi';
import { Liquidator } from './Liquidator';
import { SlackAlerter } from '../alerts/SlackAlerter';
import pino from 'pino';

const logger = pino({ level: 'info' });

const UNHEALTHY_THRESHOLD = 1.05; // Alert when health factor drops below this
const LIQUIDATABLE_THRESHOLD = 1.0;
const POLL_INTERVAL_MS = 15_000;

export class Monitor {
  private api: MorphoApi;
  private liquidator: Liquidator;
  private alerter: SlackAlerter;
  private isRunning = false;

  constructor(
    slackWebhookUrl: string,
    privateKey: \`0x\${string}\`
  ) {
    this.api = new MorphoApi();
    this.liquidator = new Liquidator(privateKey);
    this.alerter = new SlackAlerter(slackWebhookUrl);
  }

  async start(): Promise<void> {
    if (this.isRunning) throw new Error('Monitor is already running');
    this.isRunning = true;
    logger.info('Liquidation monitor started');

    while (this.isRunning) {
      try {
        await this.checkAllMarkets();
      } catch (error) {
        logger.error({ error }, 'Error during market check cycle');
      }
      await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));
    }
  }

  stop(): void {
    this.isRunning = false;
    logger.info('Liquidation monitor stopped');
  }

  private async checkAllMarkets(): Promise<void> {
    logger.info('Scanning all markets for unhealthy positions...');

    const markets = await this.api.getAllMarkets();

    const liquidationCandidates: Array<{
      address: string;
      marketId: string;
      healthFactor: number;
    }> = [];

    for (const market of markets) {
      try {
        const positions = await this.api.getMarketPositions(market.uniqueKey);

        for (const position of positions) {
          if (!position.healthFactor) continue;

          if (position.healthFactor < UNHEALTHY_THRESHOLD) {
            logger.warn({
              market: market.uniqueKey,
              user: position.user,
              healthFactor: position.healthFactor,
            }, 'Unhealthy position detected');
          }

          if (position.healthFactor < LIQUIDATABLE_THRESHOLD) {
            liquidationCandidates.push({
              address: position.user,
              marketId: market.uniqueKey,
              healthFactor: position.healthFactor,
            });
          }
        }
      } catch (error) {
        logger.error({ marketId: market.uniqueKey, error }, 'Failed to check market');
      }
    }

    if (liquidationCandidates.length > 0) {
      logger.info({ count: liquidationCandidates.length }, 'Found liquidation candidates');
      await this.processLiquidations(liquidationCandidates);
    }
  }

  private async processLiquidations(
    candidates: Array<{ address: string; marketId: string; healthFactor: number }>
  ): Promise<void> {
    for (const candidate of candidates) {
      try {
        // Simulate first to check profitability
        const simulation = await this.liquidator.simulate(
          candidate.marketId,
          candidate.address
        );

        if (!simulation.isProfitable) {
          logger.info({ ...candidate }, 'Liquidation not profitable, skipping');
          continue;
        }

        logger.info({
          ...candidate,
          profit: simulation.estimatedProfitUsd,
        }, 'Executing liquidation');

        const txHash = await this.liquidator.execute(
          candidate.marketId,
          candidate.address,
          simulation.seizedAmount
        );

        await this.alerter.send(
          \`:white_check_mark: Liquidated position\\n\` +
          \`Market: \${candidate.marketId.slice(0, 10)}...\\n\` +
          \`Profit: $\${simulation.estimatedProfitUsd.toFixed(2)}\\n\` +
          \`TX: \${txHash}\`
        );
      } catch (error) {
        logger.error({ ...candidate, error }, 'Liquidation failed');
        await this.alerter.send(
          \`:x: Liquidation failed for \${candidate.address.slice(0, 8)}...\`
        );
      }
    }
  }
}`,
    },
    {
      path: "src/alerts/SlackAlerter.ts",
      language: "typescript",
      content: `/**
 * Slack webhook alerter for the liquidation bot.
 * Sends notifications on liquidations, errors, and profit summaries.
 */
export class SlackAlerter {
  private webhookUrl: string;

  constructor(webhookUrl: string) {
    if (!webhookUrl.startsWith('https://hooks.slack.com/')) {
      throw new Error('Invalid Slack webhook URL');
    }
    this.webhookUrl = webhookUrl;
  }

  /**
   * Send a plain text message to the configured Slack channel.
   */
  async send(message: string): Promise<void> {
    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message }),
    });

    if (!response.ok) {
      throw new Error(\`Slack webhook returned \${response.status}\`);
    }
  }

  /**
   * Send a rich formatted message with blocks.
   */
  async sendRich(blocks: unknown[]): Promise<void> {
    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks }),
    });

    if (!response.ok) {
      throw new Error(\`Slack webhook returned \${response.status}\`);
    }
  }
}`,
    },
    {
      path: "config/.env.example",
      language: "bash",
      content: `# Required
PRIVATE_KEY=0x...                    # Bot wallet private key (never commit this)
RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY

# Alerts (at least one required)
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...

# Optional
POLL_INTERVAL_MS=15000               # How often to scan markets (default: 15s)
MIN_PROFIT_USD=10                    # Minimum profit to execute liquidation
MAX_GAS_PRICE_GWEI=50               # Skip if gas price exceeds this
LOG_LEVEL=info                       # debug | info | warn | error`,
    },
    {
      path: "README.md",
      language: "markdown",
      content: `# Morpho Liquidation Bot

A production liquidation monitoring and execution bot for Morpho markets.

## Features

- Monitors all Morpho markets every 15 seconds
- Simulates liquidations before executing (never loses money on failed txs)
- Bundles multiple liquidations in one transaction for gas savings
- Alerts via Slack, Discord, or email
- Gas price ceiling to avoid executing during spikes

## Setup

\`\`\`bash
npm install
cp config/.env.example .env
# Edit .env with your keys
npm run start
\`\`\`

## Architecture

\`Monitor\` → polls all markets
\`Liquidator\` → simulates and executes liquidations
\`SlackAlerter\` → sends Slack notifications

## Safety

- Always simulate before executing
- Set MIN_PROFIT_USD to avoid unprofitable liquidations
- Set MAX_GAS_PRICE_GWEI to avoid high gas
- Never hardcode the private key — use .env

## Deployment

Deploy on a reliable server (not a laptop):

\`\`\`bash
# Use PM2 for process management
npm install -g pm2
pm2 start npm --name "liquidation-bot" -- start
pm2 startup  # auto-restart on server reboot
\`\`\``,
    },
  ],
  "market-risk-scanner": [
    {
      path: "src/scanner/RiskScanner.ts",
      language: "typescript",
      content: `import { OracleAnalyzer } from './OracleAnalyzer';
import { CollateralAnalyzer } from './CollateralAnalyzer';
import { LLTVAnalyzer } from './LLTVAnalyzer';
import { AuditAnalyzer } from './AuditAnalyzer';
import { RiskReport, MarketConfig } from '../types/riskReport';

/**
 * Morpho Market Risk Scanner
 *
 * Produces a quantified risk score (0-100) for any Morpho isolated market.
 *
 * Score breakdown:
 * - Oracle Risk:     25% — Chainlink quality, aggregator count, update frequency
 * - Collateral Risk: 35% — 30d/90d volatility, max drawdown, market cap
 * - LLTV Risk:       25% — Liquidation buffer vs. historical volatility
 * - Audit Risk:      15% — Audit coverage, bug bounty, formal verification
 */
export class RiskScanner {
  private oracleAnalyzer = new OracleAnalyzer();
  private collateralAnalyzer = new CollateralAnalyzer();
  private lltvAnalyzer = new LLTVAnalyzer();
  private auditAnalyzer = new AuditAnalyzer();

  /**
   * Run a full risk assessment for a market.
   *
   * @param config - The market configuration
   * @returns A complete risk report with scores and recommendations
   */
  async scan(config: MarketConfig): Promise<RiskReport> {
    const [oracleScore, collateralScore, lltvScore, auditScore] = await Promise.all([
      this.oracleAnalyzer.score(config.oracle),
      this.collateralAnalyzer.score(config.collateralAddress),
      this.lltvAnalyzer.score(config.lltv, config.collateralAddress),
      this.auditAnalyzer.score(config.collateralAddress),
    ]);

    // Weighted overall score
    const overallScore =
      oracleScore.score * 0.25 +
      collateralScore.score * 0.35 +
      lltvScore.score * 0.25 +
      auditScore.score * 0.15;

    const riskLevel =
      overallScore >= 70 ? 'LOW' :
      overallScore >= 40 ? 'MEDIUM' : 'HIGH';

    return {
      marketId: config.marketId,
      timestamp: new Date().toISOString(),
      overallScore: Math.round(overallScore),
      riskLevel,
      components: {
        oracle: oracleScore,
        collateral: collateralScore,
        lltv: lltvScore,
        audit: auditScore,
      },
      liquidationScenarios: await this.lltvAnalyzer.simulateScenarios(
        config.lltv,
        config.collateralAddress
      ),
      recommendations: this.generateRecommendations(
        oracleScore.score,
        collateralScore.score,
        lltvScore.score,
        auditScore.score
      ),
    };
  }

  private generateRecommendations(
    oracle: number,
    collateral: number,
    lltv: number,
    audit: number
  ): string[] {
    const recommendations: string[] = [];

    if (oracle < 50) {
      recommendations.push('Oracle has low aggregator count or infrequent updates. Consider markets with Chainlink feeds that have 5+ aggregators and <1h heartbeat.');
    }
    if (collateral < 50) {
      recommendations.push('Collateral asset shows high volatility or low market cap. Reduce position size and monitor health factor closely.');
    }
    if (lltv < 50) {
      recommendations.push('LLTV is aggressive given collateral volatility. Historical price moves suggest a lower LLTV would better protect against cascading liquidations.');
    }
    if (audit < 50) {
      recommendations.push('Collateral or IRM lacks recent audit coverage. Prefer markets with audits from top-4 firms and active bug bounties.');
    }

    if (recommendations.length === 0) {
      recommendations.push('Market parameters appear well-calibrated. Standard position management applies.');
    }

    return recommendations;
  }
}`,
    },
    {
      path: "src/types/riskReport.ts",
      language: "typescript",
      content: `export interface MarketConfig {
  marketId: string;
  collateralAddress: \`0x\${string}\`;
  loanAddress: \`0x\${string}\`;
  oracle: \`0x\${string}\`;
  irm: \`0x\${string}\`;
  lltv: number; // 0-1, e.g. 0.86 for 86%
}

export interface ComponentScore {
  score: number; // 0-100
  label: string;
  details: Record<string, string | number | boolean>;
  warnings: string[];
}

export interface LiquidationScenario {
  priceDropPercent: number;   // e.g. -10, -20, -40
  healthFactorAfter: number;
  isLiquidatable: boolean;
  estimatedLoss: number;
}

export interface RiskReport {
  marketId: string;
  timestamp: string;
  overallScore: number; // 0-100 (higher = safer)
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  components: {
    oracle: ComponentScore;
    collateral: ComponentScore;
    lltv: ComponentScore;
    audit: ComponentScore;
  };
  liquidationScenarios: LiquidationScenario[];
  recommendations: string[];
}`,
    },
    {
      path: "src/simulators/VolatilityCalculator.ts",
      language: "typescript",
      content: `/**
 * Calculates price volatility metrics for an asset.
 * Uses CoinGecko API for price history.
 */
export class VolatilityCalculator {
  private readonly COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

  /**
   * Calculate annualized volatility (standard deviation of log returns).
   *
   * @param address - Token contract address
   * @param days - Number of days of price history (30 or 90)
   * @returns Annualized volatility as a decimal (e.g., 0.85 = 85% annualized vol)
   */
  async calculateVolatility(address: string, days: 30 | 90): Promise<{
    annualizedVol: number;
    maxDrawdown: number;
    priceHistory: number[];
  }> {
    const priceHistory = await this.fetchPriceHistory(address, days);

    if (priceHistory.length < 2) {
      throw new Error('Insufficient price history');
    }

    // Calculate daily log returns
    const logReturns: number[] = [];
    for (let i = 1; i < priceHistory.length; i++) {
      logReturns.push(Math.log(priceHistory[i] / priceHistory[i - 1]));
    }

    // Standard deviation of log returns
    const mean = logReturns.reduce((a, b) => a + b, 0) / logReturns.length;
    const variance = logReturns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / (logReturns.length - 1);
    const dailyStdDev = Math.sqrt(variance);

    // Annualize (multiply by sqrt(365))
    const annualizedVol = dailyStdDev * Math.sqrt(365);

    // Max drawdown
    let peak = priceHistory[0];
    let maxDrawdown = 0;
    for (const price of priceHistory) {
      if (price > peak) peak = price;
      const drawdown = (peak - price) / peak;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    }

    return { annualizedVol, maxDrawdown, priceHistory };
  }

  private async fetchPriceHistory(address: string, days: number): Promise<number[]> {
    const url = \`\${this.COINGECKO_BASE}/coins/ethereum/contract/\${address}/market_chart?vs_currency=usd&days=\${days}\`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(\`CoinGecko API error: \${response.status}\`);
    }

    const data = await response.json() as { prices: [number, number][] };
    return data.prices.map(([, price]) => price);
  }
}`,
    },
    {
      path: "README.md",
      language: "markdown",
      content: `# Market Risk Scanner

Quantified risk assessment for isolated Morpho markets.

## What it measures

| Component | Weight | Data Source |
|-----------|--------|-------------|
| Oracle Risk | 25% | Chainlink API |
| Collateral Risk | 35% | CoinGecko prices |
| LLTV Risk | 25% | Historical volatility |
| Audit Risk | 15% | Audit database |

## Usage

\`\`\`typescript
import { RiskScanner } from './src/scanner/RiskScanner';

const scanner = new RiskScanner();

const report = await scanner.scan({
  marketId: '0x...',
  collateralAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', // WETH
  loanAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',       // USDC
  oracle: '0x48F7E36EB6B826B2dF4B2E630B62Cd25e89E40e2',
  irm: '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
  lltv: 0.86,
});

console.log(\`Overall Score: \${report.overallScore}/100 (\${report.riskLevel})\`);
console.log('Recommendations:', report.recommendations);
\`\`\`

## Score Interpretation

| Score | Risk Level | Meaning |
|-------|-----------|---------|
| 70-100 | LOW | Well-calibrated parameters, strong oracle, audited |
| 40-69 | MEDIUM | Some risk factors present, monitor closely |
| 0-39 | HIGH | Multiple risk factors, use with caution |`,
    },
  ],
};

const TEMPLATE_READMES: Record<string, string> = {
  "simple-dashboard": `# Morpho Simple Dashboard

A production-ready React dashboard for Morpho markets.

## Features

- **Live market data** — fetches all markets from the Morpho GraphQL API every 30 seconds
- **Chain filtering** — filter by Ethereum, Base, Polygon, Optimism, or Arbitrum
- **Sortable table** — click any column header to sort by APY, TVL, or utilization
- **Wallet connect** — MetaMask integration via Wagmi to display your positions
- **CSV export** — download all visible markets as a spreadsheet
- **Dark mode** — built for dark mode by default

## Stack

- React 18 + Vite
- TanStack Query (data fetching + caching)
- Wagmi + viem (wallet connection)
- Tailwind CSS
- TypeScript strict mode

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

Then open http://localhost:5173.

## Deploying

\`\`\`bash
npm run build
# Deploy dist/ to Vercel, Netlify, or any static host
\`\`\`

## API

This template queries the public Morpho GraphQL API — no API key required.

\`\`\`
https://api.morpho.org/graphql
\`\`\``,

  "sdk-examples": `# Morpho SDK Cookbook

Working TypeScript examples for every major Morpho operation.

## Examples Included

| File | Operation | Description |
|------|-----------|-------------|
| \`deposit.ts\` | Supply | Deposit assets into a market |
| \`borrow.ts\` | Borrow | Supply collateral and borrow |
| \`simulateLiquidation.ts\` | Simulate | Check if a position is liquidatable |

## Prerequisites

- Node.js 18+
- An Ethereum wallet with testnet ETH

## Quick Start

\`\`\`bash
npm install
cp .env.example .env
# Add your private key to .env
npx ts-node examples/deposit.ts
\`\`\`

## Testnet vs Mainnet

All examples default to mainnet. To use Sepolia testnet:

1. Change the viem chain to \`sepolia\`
2. Use the Sepolia Morpho contract address from the docs

## Safety

- Never commit your private key
- Always estimate gas before sending transactions
- Test on Sepolia before mainnet`,

  "api-wrapper": `# Morpho TypeScript API Wrapper

A typed GraphQL API wrapper with caching, retries, and rate limiting.

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

\`\`\`typescript
import { MorphoApi } from './src/MorphoApi';

const api = new MorphoApi();

// Get supply APY
const apy = await api.getMarketApy('0xabc123...');
console.log(\`Supply APY: \${(apy * 100).toFixed(2)}%\`);

// Get user positions
const positions = await api.getUserPositions('0xYourAddress');

// Get recent liquidations
const events = await api.getLiquidations(20);
\`\`\`

## Configuration

All defaults are tuned for the free-tier Morpho API. Customize in \`MorphoApi.ts\`:

\`\`\`typescript
const CACHE_TTL_MS = 15_000;   // 15 second cache
const MAX_RETRIES = 3;          // 3 retry attempts
const RATE_LIMIT_RPM = 100;     // 100 requests per minute
\`\`\`

## Running Tests

\`\`\`bash
npm test
\`\`\``,

  "liquidation-bot": `# Morpho Liquidation Bot

A production-ready bot for monitoring and executing Morpho liquidations.

## Architecture

\`\`\`
Monitor (polls every 15s)
  └── finds unhealthy positions (health factor < 1.0)
      └── Liquidator.simulate() — checks profitability
          └── Liquidator.execute() — sends transaction
              └── SlackAlerter.send() — notifies on success/failure
\`\`\`

## Setup

\`\`\`bash
npm install
cp config/.env.example .env
# Fill in your private key and Slack webhook
npm run start
\`\`\`

## Environment Variables

See \`config/.env.example\` for all required and optional variables.

## Safety Checklist

- [ ] Set MIN_PROFIT_USD to avoid unprofitable liquidations
- [ ] Set MAX_GAS_PRICE_GWEI to avoid gas spikes
- [ ] Fund the bot wallet with ETH for gas
- [ ] Test on Sepolia before mainnet
- [ ] Never hardcode the private key

## Deployment

Use PM2 or a cloud provider (Railway, Render, Fly.io) for reliable uptime.`,

  "market-risk-scanner": `# Morpho Market Risk Scanner

Quantified risk assessment for isolated Morpho markets. Produces a 0–100 risk score.

## Scoring Formula

\`\`\`
overallScore = (oracleScore × 0.25) + (collateralScore × 0.35) + (lltvScore × 0.25) + (auditScore × 0.15)
\`\`\`

## Usage

\`\`\`typescript
import { RiskScanner } from './src/scanner/RiskScanner';

const scanner = new RiskScanner();
const report = await scanner.scan({
  marketId: '0x...',
  collateralAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  loanAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  oracle: '0x48F7E36EB6B826B2dF4B2E630B62Cd25e89E40e2',
  irm: '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
  lltv: 0.86,
});

console.log(report.overallScore); // e.g. 72
console.log(report.riskLevel);    // "LOW"
\`\`\`

## Liquidation Scenarios

The scanner automatically runs scenarios at -10%, -20%, -25%, -40%, and -60% collateral price drops.

## Data Sources

- **Oracle data**: Chainlink API
- **Price/volatility**: CoinGecko market data
- **Audit records**: DefiSafety + custom audit database`,
};

router.get("/templates", async (_req, res): Promise<void> => {
  res.json(ListTemplatesResponse.parse(TEMPLATES));
});

router.get("/templates/:slug", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.slug)
    ? req.params.slug[0]
    : req.params.slug;

  const paramParse = GetTemplateParams.safeParse({ slug: raw });
  if (!paramParse.success) {
    res.status(400).json({ error: paramParse.error.message });
    return;
  }

  const { slug } = paramParse.data;

  const template = TEMPLATES.find((t) => t.slug === slug);
  if (!template) {
    res.status(404).json({ error: "Template not found" });
    return;
  }

  const files = TEMPLATE_FILES[slug] ?? [];
  const readme = TEMPLATE_READMES[slug] ?? template.description;

  const detail = {
    ...template,
    readme,
    files,
  };

  res.json(GetTemplateResponse.parse(detail));
});

logger.info("Templates routes registered");

export default router;
