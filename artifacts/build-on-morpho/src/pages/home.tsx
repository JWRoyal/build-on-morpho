import { Link } from "wouter";
import { ArrowRight, Activity, Blocks, Network, Database, ExternalLink, Code2, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGetMorphoMarketsStats, useListTemplates } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";
import { TemplateCard } from "@/components/template-card";
import { Skeleton } from "@/components/ui/skeleton";

export function Home() {
  const { data: stats, isLoading: statsLoading } = useGetMorphoMarketsStats();
  const { data: templates, isLoading: templatesLoading } = useListTemplates();

  return (
    <div className="flex flex-col min-h-screen">

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,hsl(262_83%_58%/0.15),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(0_0%_100%/0.03)_1px,transparent_1px),linear-gradient(to_bottom,hsl(0_0%_100%/0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="container max-w-screen-2xl relative z-10 py-24 lg:py-36">
          <div className="max-w-3xl">
            <Badge
              variant="outline"
              className="mb-6 font-mono text-xs bg-primary/10 text-primary border-primary/25 px-3 py-1 rounded-full"
            >
              <span className="mr-1.5 inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Live data from api.morpho.org
            </Badge>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tighter mb-6 leading-[1.05]">
              Build the Future
              <br />
              <span className="text-muted-foreground/60">of Lending.</span>
            </h1>
            <p className="text-lg text-muted-foreground font-mono leading-relaxed mb-10 max-w-2xl">
              {"// The fastest way for developers to integrate Morpho protocol."}
              <br className="hidden sm:block" />
              {"// 5 production-ready templates. Real-time market data. Zero boilerplate."}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/templates">
                <Button
                  size="lg"
                  className="h-11 px-7 font-mono tracking-wide rounded-md gap-2"
                >
                  Explore Templates <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 px-7 font-mono tracking-wide rounded-md gap-2 border-border/60 bg-background/50"
                >
                  Live Dashboard <Activity className="h-4 w-4" />
                </Button>
              </Link>
              <a
                href="https://docs.morpho.org"
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-5 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
              >
                Docs <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Protocol Stats */}
      <section className="border-b border-border/40 bg-card/20">
        <div className="container max-w-screen-2xl py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
            <StatCard
              icon={<Database className="h-4 w-4 text-primary" />}
              label="Total Protocol TVL"
              value={statsLoading ? null : stats?.totalTvlUsd ? formatCurrency(stats.totalTvlUsd) : "$0"}
            />
            <StatCard
              icon={<Blocks className="h-4 w-4 text-primary" />}
              label="Active Markets"
              value={statsLoading ? null : stats?.totalMarketsCount?.toString() || "0"}
            />
            <StatCard
              icon={<Network className="h-4 w-4 text-primary" />}
              label="Supported Chains"
              value={statsLoading ? null : stats?.chainBreakdown?.length.toString() || "0"}
            />
          </div>
        </div>
      </section>

      {/* Why section */}
      <section className="border-b border-border/40">
        <div className="container max-w-screen-2xl py-20">
          <div className="mb-12 text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-bold tracking-tight mb-3">Everything you need to ship fast</h2>
            <p className="text-muted-foreground text-sm font-mono">
              {"// From data fetching to liquidation bots — covered."}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Zap className="h-5 w-5 text-primary" />}
              title="Real-time market data"
              description="Every template connects directly to the Morpho GraphQL API. No mocks, no stubs — production data from day one."
            />
            <FeatureCard
              icon={<Code2 className="h-5 w-5 text-primary" />}
              title="TypeScript first"
              description="Full type safety end-to-end. Generated clients, Zod-validated schemas, and strongly-typed SDK wrappers."
            />
            <FeatureCard
              icon={<Shield className="h-5 w-5 text-primary" />}
              title="Battle-tested patterns"
              description="Liquidation bots, risk scanners, and vault managers drawn from real production deployments on Morpho."
            />
          </div>
        </div>
      </section>

      {/* Featured Templates */}
      <section className="py-20">
        <div className="container max-w-screen-2xl">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-mono text-primary uppercase tracking-widest mb-2">Templates</p>
              <h2 className="text-3xl font-bold tracking-tight">Start with a template</h2>
            </div>
            <Link href="/templates">
              <Button variant="ghost" size="sm" className="font-mono text-sm text-muted-foreground hidden sm:flex gap-1.5">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {templatesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-[240px] w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {templates?.slice(0, 3).map((template) => (
                <TemplateCard key={template.slug} template={template} />
              ))}
            </div>
          )}

          {!templatesLoading && templates && templates.length > 3 && (
            <div className="mt-8 text-center">
              <Link href="/templates">
                <Button variant="outline" className="font-mono gap-2 border-border/60">
                  See all {templates.length} templates <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/40 bg-card/20">
        <div className="container max-w-screen-2xl py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-primary uppercase tracking-widest mb-3">Live data</p>
            <h2 className="text-3xl font-bold tracking-tight mb-4">
              Monitor every market in real time
            </h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Track TVL, supply APY, borrow rates, and utilization across all Morpho markets —
              filtered by chain, sortable by any metric, with 30-second auto-refresh.
            </p>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="font-mono gap-2 border-border/60 h-11 px-7">
                Open Dashboard <Activity className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null }) {
  return (
    <div className="flex items-center gap-4 p-5 rounded-lg border border-border/50 bg-background/40 hover:bg-card/60 transition-colors">
      <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1 truncate">{label}</p>
        {value === null ? (
          <Skeleton className="h-7 w-24" />
        ) : (
          <span className="text-2xl font-bold tracking-tight">{value}</span>
        )}
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-lg border border-border/40 bg-card/20 hover:bg-card/40 transition-colors">
      <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-semibold mb-2 tracking-tight">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
