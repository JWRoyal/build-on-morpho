import { useState, useEffect } from "react";
import { 
  Activity, ArrowUpDown, ChevronDown, ChevronUp, Search, 
  Wallet, RefreshCw, AlertCircle
} from "lucide-react";
import { 
  useGetMorphoMarkets, 
  useGetMorphoMarketsStats,
  useGetUserPositions,
  getGetMorphoMarketsQueryKey,
  getGetUserPositionsQueryKey
} from "@workspace/api-client-react";
import { formatCurrency, formatPercentage } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MorphoMarket } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";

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
    case 1: return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    case 8453: return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case 137: return "bg-purple-500/10 text-purple-500 border-purple-500/20";
    case 10: return "bg-red-500/10 text-red-500 border-red-500/20";
    case 42161: return "bg-sky-500/10 text-sky-500 border-sky-500/20";
    default: return "bg-muted text-muted-foreground";
  }
}

function getChainName(chainId: number) {
  return CHAINS.find(c => c.id === chainId)?.name || "Unknown";
}

export function Dashboard() {
  const queryClient = useQueryClient();
  const [chainId, setChainId] = useState<number | null>(null);
  const [orderBy, setOrderBy] = useState<string | null>("tvl");
  const [walletAddress, setWalletAddress] = useState("");
  const [activeAddress, setActiveAddress] = useState("");
  const [lastRefresh, setLastRefresh] = useState(new Date());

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
    if (!isRefetching) {
      setLastRefresh(new Date());
    }
  }, [isRefetching]);

  const handleWalletSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveAddress(walletAddress);
  };

  const handleSort = (field: string) => {
    if (orderBy === field) {
      setOrderBy(null);
    } else {
      setOrderBy(field);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="border-b border-border/40 bg-card/30">
        <div className="container max-w-screen-2xl py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center">
                <Activity className="mr-3 h-6 w-6 text-primary" />
                Markets Dashboard
              </h1>
              <p className="text-muted-foreground font-mono text-sm">Real-time protocol metrics and market data.</p>
            </div>
            
            <div className="flex items-center gap-2 text-xs font-mono bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-muted-foreground">Auto-refresh active</span>
              <span className="text-muted-foreground/50 mx-1">|</span>
              <span className="text-muted-foreground">Last: {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit', second: '2-digit' })}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wider">Total TVL</div>
              <div className="text-2xl font-bold">
                {statsLoading ? <Skeleton className="h-8 w-24" /> : stats?.totalTvlUsd ? formatCurrency(stats.totalTvlUsd) : "$0"}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wider">Total Supply</div>
              <div className="text-2xl font-bold">
                {statsLoading ? <Skeleton className="h-8 w-24" /> : stats?.totalSupplyUsd ? formatCurrency(stats.totalSupplyUsd) : "$0"}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wider">Total Borrow</div>
              <div className="text-2xl font-bold">
                {statsLoading ? <Skeleton className="h-8 w-24" /> : stats?.totalBorrowUsd ? formatCurrency(stats.totalBorrowUsd) : "$0"}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wider">Avg APY</div>
              <div className="text-2xl font-bold text-primary">
                {statsLoading ? <Skeleton className="h-8 w-16" /> : stats?.avgSupplyApy ? formatPercentage(stats.avgSupplyApy) : "0%"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container max-w-screen-2xl py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <div className="flex w-full md:w-auto items-center gap-4">
            <Select value={chainId?.toString() || "all"} onValueChange={(v) => setChainId(v === "all" ? null : parseInt(v))}>
              <SelectTrigger className="w-[180px] font-mono text-sm">
                <SelectValue placeholder="All Chains" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Chains</SelectItem>
                {CHAINS.filter(c => c.id !== null).map(chain => (
                  <SelectItem key={chain.id} value={chain.id!.toString()}>{chain.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <form onSubmit={handleWalletSearch} className="flex w-full md:w-auto items-center gap-2">
            <div className="relative w-full md:w-[300px]">
              <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Enter wallet address..." 
                className="pl-9 font-mono text-sm"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" className="font-mono">Search</Button>
          </form>
        </div>

        {activeAddress && (
          <div className="mb-12">
            <h3 className="text-xl font-bold mb-4 font-mono flex items-center border-b border-border/50 pb-2">
              <Wallet className="mr-2 h-5 w-5 text-primary" />
              Positions for {activeAddress.slice(0, 6)}...{activeAddress.slice(-4)}
            </h3>
            
            {positionsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : positions && positions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {positions.map((pos, i) => (
                  <div key={i} className="p-5 rounded-lg border border-border bg-card">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2 font-mono font-bold text-lg">
                        {pos.collateralSymbol} / {pos.loanSymbol}
                      </div>
                      {pos.healthFactor && (
                        <Badge variant="outline" className={pos.healthFactor < 1.1 ? "text-destructive border-destructive/50" : "text-green-500 border-green-500/50"}>
                          HF: {pos.healthFactor.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-2 font-mono text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Supplied:</span>
                        <span>{formatCurrency(pos.supplyAssetsUsd)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Borrowed:</span>
                        <span>{formatCurrency(pos.borrowAssetsUsd)}</span>
                      </div>
                      {pos.collateralAssetsUsd && (
                        <div className="flex justify-between text-primary">
                          <span className="text-muted-foreground">Collateral:</span>
                          <span>{formatCurrency(pos.collateralAssetsUsd)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-border/50 rounded-lg bg-card/20">
                <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
                <p className="font-mono text-sm text-muted-foreground">No active positions found for this address.</p>
              </div>
            )}
          </div>
        )}

        <div className="rounded-md border border-border/50 overflow-hidden bg-card/30">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-background/80 text-muted-foreground font-mono text-xs uppercase border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Market</th>
                  <th className="px-6 py-4 font-medium">Chain</th>
                  <th className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('tvl')}>
                    <div className="flex items-center">
                      TVL {orderBy === 'tvl' && <ArrowUpDown className="ml-1 h-3 w-3" />}
                    </div>
                  </th>
                  <th className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('apy')}>
                    <div className="flex items-center">
                      Supply APY {orderBy === 'apy' && <ArrowUpDown className="ml-1 h-3 w-3" />}
                    </div>
                  </th>
                  <th className="px-6 py-4 font-medium">Borrow APY</th>
                  <th className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('utilization')}>
                    <div className="flex items-center">
                      Utilization {orderBy === 'utilization' && <ArrowUpDown className="ml-1 h-3 w-3" />}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {marketsLoading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="hover:bg-muted/30">
                      <td className="px-6 py-4"><Skeleton className="h-5 w-24" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-5 w-20" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                    </tr>
                  ))
                ) : markets?.length ? (
                  markets.map((market: MorphoMarket) => (
                    <tr key={market.id} className="hover:bg-muted/30 transition-colors font-mono">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 font-bold text-base">
                          {market.collateralSymbol} <span className="text-muted-foreground/40 font-normal">/</span> {market.loanSymbol}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1">
                          LLTV: {formatPercentage(market.lltv)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className={`font-mono uppercase text-[10px] tracking-wider ${getChainColor(market.chainId)}`}>
                          {getChainName(market.chainId)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {formatCurrency(market.tvlUsd)}
                      </td>
                      <td className="px-6 py-4 text-primary font-bold">
                        {formatPercentage(market.supplyApy)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {formatPercentage(market.borrowApy)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="w-12">{formatPercentage(market.utilizationRate)}</span>
                          <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary" 
                              style={{ width: `${market.utilizationRate * 100}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground font-mono">
                      No markets found matching criteria.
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
