import { Link, useLocation } from "wouter";
import { Terminal, Github, ExternalLink } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck({ query: { refetchInterval: 60000 } });

  return (
    <div className="min-h-screen w-full flex flex-col bg-background text-foreground dark">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-screen-2xl flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-7 h-7 rounded bg-primary/15 border border-primary/30 flex items-center justify-center group-hover:bg-primary/25 transition-colors">
                <Terminal className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-bold text-sm tracking-tight hidden sm:block">BuildOnMorpho</span>
            </Link>
            <nav className="flex items-center gap-1">
              <Link
                href="/dashboard"
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  location === "/dashboard"
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/templates"
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  location.startsWith("/templates")
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                Templates
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3 opacity-50" />
            </a>
            <div className="h-4 w-px bg-border/60 hidden sm:block" />
            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${
                  health?.status === "ok" ? "bg-emerald-500" : "bg-yellow-500"
                }`}
              />
              <span className="text-muted-foreground">
                {health?.status === "ok" ? "API live" : "Connecting…"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/40 bg-card/20">
        <div className="container max-w-screen-2xl py-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded bg-primary/15 border border-primary/30 flex items-center justify-center">
                <Terminal className="h-3 w-3 text-primary" />
              </div>
              <span className="text-sm font-semibold">BuildOnMorpho</span>
              <span className="text-muted-foreground text-sm">—</span>
              <span className="text-muted-foreground text-sm">Developer tooling for Morpho protocol</span>
            </div>
            <div className="flex items-center gap-6 text-xs text-muted-foreground font-mono">
              <a
                href="https://morpho.org"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors flex items-center gap-1"
              >
                morpho.org <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://docs.morpho.org"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors flex items-center gap-1"
              >
                docs <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://api.morpho.org/graphql"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors flex items-center gap-1"
              >
                GraphQL API <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
