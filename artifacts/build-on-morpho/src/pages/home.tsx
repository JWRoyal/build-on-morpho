import { Link } from "wouter";
import { ArrowRight, Activity, Blocks, LayoutTemplate, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetMorphoMarketsStats, useListTemplates } from "@workspace/api-client-react";
import { formatCurrency, formatPercentage } from "@/lib/format";
import { TemplateCard } from "@/components/template-card";
import { Skeleton } from "@/components/ui/skeleton";

export function Home() {
  const { data: stats, isLoading: statsLoading } = useGetMorphoMarketsStats();
  const { data: templates, isLoading: templatesLoading } = useListTemplates();

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative overflow-hidden py-24 lg:py-32 border-b border-border/40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
        <div className="container relative z-10 max-w-screen-2xl">
          <div className="max-w-3xl">
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
              Build the Future of Lending.
            </h1>
            <p className="text-xl text-muted-foreground font-mono leading-relaxed mb-10 max-w-2xl">
              {"// The fastest way for developers to build on Morpho protocol. Precise, technical, and uncompromising."}
            </p>
            <div className="flex items-center gap-4">
              <Link href="/templates">
                <Button size="lg" className="h-12 px-8 font-mono tracking-wide rounded-none border border-primary/50">
                  Explore Templates <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="h-12 px-8 font-mono tracking-wide rounded-none bg-background/50 backdrop-blur">
                  View Markets <Activity className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border/40 bg-card/30">
        <div className="container max-w-screen-2xl py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatCard 
              icon={<Database className="h-5 w-5 text-primary" />}
              label="Total Protocol TVL" 
              value={statsLoading ? null : stats?.totalTvlUsd ? formatCurrency(stats.totalTvlUsd) : "0"} 
            />
            <StatCard 
              icon={<Blocks className="h-5 w-5 text-primary" />}
              label="Active Markets" 
              value={statsLoading ? null : stats?.totalMarketsCount?.toString() || "0"} 
            />
            <StatCard 
              icon={<Network className="h-5 w-5 text-primary" />}
              label="Supported Chains" 
              value={statsLoading ? null : stats?.chainBreakdown?.length.toString() || "0"} 
            />
          </div>
        </div>
      </section>

      <section className="py-24 container max-w-screen-2xl">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2 flex items-center">
              <LayoutTemplate className="mr-3 h-6 w-6 text-primary" />
              Featured Templates
            </h2>
            <p className="text-muted-foreground font-mono text-sm">Production-ready setups to bootstrap your project.</p>
          </div>
          <Link href="/templates">
            <Button variant="ghost" className="font-mono text-sm hidden sm:flex">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {templatesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-[250px] w-full bg-card" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates?.slice(0, 5).map(template => (
              <TemplateCard key={template.slug} template={template} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { Database } from "lucide-react";

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null }) {
  return (
    <div className="flex flex-col p-6 rounded-lg border border-border/50 bg-background/50 hover:bg-card/50 transition-colors">
      <div className="flex items-center mb-4 text-muted-foreground">
        {icon}
        <span className="ml-2 font-mono text-sm tracking-widest uppercase">{label}</span>
      </div>
      {value === null ? (
        <Skeleton className="h-10 w-32" />
      ) : (
        <span className="text-4xl font-bold tracking-tighter">{value}</span>
      )}
    </div>
  );
}
