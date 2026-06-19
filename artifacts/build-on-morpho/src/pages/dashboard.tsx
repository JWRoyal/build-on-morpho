import { useState, useEffect } from "react";
import {
  Activity, ArrowUpDown, Search,
  Wallet, AlertCircle, TrendingUp, DollarSign, BarChart3, Percent
} from "lucide-react";
import {
  useGetMorphoMarkets,
  useGetMorphoMarketsStats,
  useGetUserPositions,
  getGetUserPositionsQueryKey
} from "@workspace/api-client-react";
import { formatCurrency, formatPercentage } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MorphoMarket } from "@workspace/api-client-react/src/generated/api.schemas";

const CHAINS = [
  { id: null, name: "All Chains" },
  { id: 1, name: "Ethereum" },
  { id: 8453, name: "Base" },
  { id: 137, name: "Polygon" },
  { id: 10, name: "Optimism" },
  { id: 42161, name: "Arbitrum" },
];

function getChainColor(chainId: number) {
  switch (chainId) {
    case 1: return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
    case 8453: return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case 137: return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    case 10: return "bg-red-500/10 text-red-400 border-red-500/20";
    case 42161: return "bg-sky-500/10 text-sky-400 border-sky-500/20";
    default: return "bg-muted/50 text-muted-foreground border-border/50";
  }
}

function getChainName(chainId: number) {
  return CHAINS.find(c => c.id === chainId)?.name || `Chain ${chainId}`;
}

export function Dashboard() {
  const [chainId, setChainId] = useState<number | null>(null);
  const [orderBy, setOrderBy] = useState<string>("tvl");
  const [walletAddress, setWalletAddress] = useState("");
  const [activeAddress, setActiveAddress] = useState("");
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [marketSearch, setMarketSearch] = useState("");

  const { data: stats, isLoading: statsLoading } = useGetMorphoMarketsStats();

  const {
    data: markets,
    isLoading: marketsLoading,
    isRefetching
  } = useGetMorphoMarkets(
    {
      ...(chainId != null ? { chainId } : {}),
      orderBy: orderBy === "apy" ? "apy" : orderBy === "utilization" ? "utilization" : "tvl",
    },
    { query: { refetchInterval: 30000 } }
  );

  const { data: positions, isLoading: positionsLoading } = useGetUserPositions(
    activeAddress,
    { query: { enabled: !!activeAddress, queryKey: getGetUserPositionsQueryKey(activeAddress) } }
  );

  useEffect(() => {
    if (!isRefetching) setLastRefresh(new Date());
  }, [isRefetching]);

  const filteredMarkets = markets?.filter((m: MorphoMarket) => {
    if (!marketSearch) return true;
    const q = marketSearch.toLowerCase();
    return (
      m.collateralSymbol.toLowerCase().includes(q) ||
      m.loanSymbol.toLowerCase().includes(q)
    );
  });

  const handleWalletSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveAddress(walletAddress.trim());
  };

  const handleSort = (field: string) => {
    setOrderBy(orderBy === field ? "tvl" : field);
  };

  return (
    <div className="flex flex-col min-h-screen">

      {/* Dashboard Header */}
      <div className="border-b border-border/40 bg-card/20">
        <div className="container max-w-screen-2xl py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-mono text-primary uppercase tracking-widest mb-2">
                Live protocol data
              </p>
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                Markets Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono bg-background/60 px-3 py-2 rounded-lg border border-border/50 self-start sm:self-auto">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-muted-foreground">Auto-refresh</span>
              <span className="text-border mx-1">|</span>
              <span className="text-muted-foreground">
                {lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={<DollarSign className="h-4 w-4" />}
              label="Total TVL"
              value={statsLoading ? null : stats?.totalTvlUsd ? formatCurrency(stats.totalTvlUsd) : "$0"}
            />
            <StatCard
              icon={<TrendingUp className="h-4 w-4" />}
              label="Total Supply"
              value={statsLoading ? null : stats?.totalSupplyUsd ? formatCurrency(stats.totalSupplyUsd) : "$0"}
            />
            <StatCard
              icon={<BarChart3 className="h-4 w-4" />}
              label="Total Borrow"
              value={statsLoading ? null : stats?.totalBorrowUsd ? formatCurrency(stats.totalBorrowUsd) : "$0"}
            />
            <StatCard
              icon={<Percent className="h-4 w-4" />}
              label="Avg Supply APY"
              value={statsLoading ? null : stats?.avgSupplyApy ? formatPercentage(stats.avgSupplyApy) : "0%"}
              highlight
            />
          </div>
        </div>
      </div>

      <div className="container max-w-screen-2xl py-8">

        {/* Wallet search */}
        <div className="bg-card/30 border border-border/40 rounded-xl p-5 mb-8">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
            Wallet position lookup
          </p>
          <form onSubmit={handleWalletSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter an Ethereum address (0x…)"
                className="pl-9 font-mono text-sm bg-background/60 border-border/50 max-w-md"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
              />
            </div>
            <Button type="submit" className="font-mono px-6">Search</Button>
          </form>
        </div>

        {/* Positions */}
        {activeAddress && (
          <div className="mb-10">
            <h3 className="text-sm font-mono font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              Positions · {activeAddress.slice(0, 8)}…{activeAddress.slice(-6)}
            </h3>
            {positionsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
              </div>
            ) : positions && positions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {positions.map((pos, i) => (
                  <div key={i} className="p-5 rounded-xl border border-border/50 bg-card/30">
                    <div className="flex justify-between items-center mb-4">
                      <div className="font-mono font-bold">
                        {pos.collateralSymbol} <span className="text-muted-foreground/50 font-normal">/</span> {pos.loanSymbol}
                      </div>
                      {pos.healthFactor && (
                        <Badge
                          variant="outline"
                          className={
                            pos.healthFactor < 1.1
                              ? "text-red-400 border-red-500/30 bg-red-500/10"
                              : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                          }
                        >
                          HF {pos.healthFactor.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-1.5 font-mono text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Supplied</span>
                        <span className="font-medium">{formatCurrency(pos.supplyAssetsUsd)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Borrowed</span>
                        <span className="font-medium">{formatCurrency(pos.borrowAssetsUsd)}</span>
                      </div>
                      {pos.collateralAssetsUsd != null && pos.collateralAssetsUsd > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Collateral</span>
                          <span className="font-medium text-primary">{formatCurrency(pos.collateralAssetsUsd)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center border border-dashed border-border/50 rounded-xl bg-card/10">
                <AlertCircle className="mx-auto h-7 w-7 text-muted-foreground mb-3" />
                <p className="font-mono text-sm text-muted-foreground">No active positions found for this address.</p>
              </div>
            )}
          </div>
        )}

        {/* Market table controls */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <Select value={chainId?.toString() || "all"} onValueChange={(v) => setChainId(v === "all" ? null : parseInt(v))}>
              <SelectTrigger className="w-44 font-mono text-sm bg-background/60 border-border/50">
                <SelectValue placeholder="All Chains" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Chains</SelectItem>
                {CHAINS.filter(c => c.id !== null).map(chain => (
                  <SelectItem key={chain.id} value={chain.id!.toString()}>{chain.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs font-mono text-muted-foreground hidden sm:block">
              {filteredMarkets ? `${filteredMarkets.length} markets` : "—"}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter by token…"
              className="pl-9 font-mono text-sm bg-background/60 border-border/50"
              value={marketSearch}
              onChange={(e) => setMarketSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Market table */}
        <div className="rounded-xl border border-border/50 overflow-hidden bg-card/20">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-background/60 text-muted-foreground font-mono text-xs uppercase border-b border-border/50">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Market</th>
                  <th className="px-5 py-3.5 font-medium">Chain</th>
                  <th
                    className="px-5 py-3.5 font-medium cursor-pointer hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort("tvl")}
                  >
                    <div className="flex items-center gap-1">
                      TVL
                      <ArrowUpDown className={`h-3 w-3 ${orderBy === "tvl" ? "text-primary" : "opacity-30"}`} />
                    </div>
                  </th>
                  <th
                    className="px-5 py-3.5 font-medium cursor-pointer hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort("apy")}
                  >
                    <div className="flex items-center gap-1">
                      Supply APY
                      <ArrowUpDown className={`h-3 w-3 ${orderBy === "apy" ? "text-primary" : "opacity-30"}`} />
                    </div>
                  </th>
                  <th className="px-5 py-3.5 font-medium">Borrow APY</th>
                  <th
                    className="px-5 py-3.5 font-medium cursor-pointer hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort("utilization")}
                  >
                    <div className="flex items-center gap-1">
                      Utilization
                      <ArrowUpDown className={`h-3 w-3 ${orderBy === "utilization" ? "text-primary" : "opacity-30"}`} />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/25">
                {marketsLoading ? (
                  [...Array(8)].map((_, i) => (
                    <tr key={i}>
                      <td className="px-5 py-4"><Skeleton className="h-5 w-28" /></td>
                      <td className="px-5 py-4"><Skeleton className="h-5 w-18" /></td>
                      <td className="px-5 py-4"><Skeleton className="h-5 w-20" /></td>
                      <td className="px-5 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-5 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-5 py-4"><Skeleton className="h-5 w-24" /></td>
                    </tr>
                  ))
                ) : filteredMarkets?.length ? (
                  filteredMarkets.map((market: MorphoMarket) => (
                    <tr key={market.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-mono font-semibold text-sm">
                          {market.collateralSymbol}
                          <span className="text-muted-foreground/40 mx-1">/</span>
                          {market.loanSymbol}
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground mt-0.5">
                          LLTV {formatPercentage(market.lltv)}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant="outline"
                          className={`font-mono text-[10px] uppercase tracking-wider ${getChainColor(market.chainId)}`}
                        >
                          {getChainName(market.chainId)}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 font-mono font-medium text-sm">
                        {formatCurrency(market.tvlUsd)}
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-sm text-primary">
                        {formatPercentage(market.supplyApy)}
                      </td>
                      <td className="px-5 py-4 font-mono text-sm text-muted-foreground">
                        {formatPercentage(market.borrowApy)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm w-12 text-right">
                            {formatPercentage(market.utilizationRate)}
                          </span>
                          <div className="w-20 h-1.5 bg-secondary/60 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                market.utilizationRate > 0.9
                                  ? "bg-red-500"
                                  : market.utilizationRate > 0.7
                                  ? "bg-yellow-500"
                                  : "bg-primary"
                              }`}
                              style={{ width: `${Math.min(market.utilizationRate * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center text-muted-foreground font-mono text-sm">
                      No markets match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  highlight?: boolean;
}) {
  return (
    <div className="p-4 rounded-xl border border-border/50 bg-background/40 hover:bg-card/50 transition-colors">
      <div className="flex items-center gap-2 text-muted-foreground mb-2">
        <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        <span className="font-mono text-xs uppercase tracking-wider truncate">{label}</span>
      </div>
      {value === null ? (
        <Skeleton className="h-8 w-24 mt-1" />
      ) : (
        <span className={`text-2xl font-bold tracking-tight ${highlight ? "text-primary" : ""}`}>
          {value}
        </span>
      )}
    </div>
  );
}
