import { Link, useLocation } from "wouter";
import { Terminal, Database, Code2, Server } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck({ query: { refetchInterval: 60000 } });

  return (
    <div className="min-h-screen w-full flex flex-col bg-background text-foreground dark">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
          <div className="mr-4 hidden md:flex items-center">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <Terminal className="h-6 w-6 text-primary" />
              <span className="hidden font-bold sm:inline-block">
                BuildOnMorpho
              </span>
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              <Link
                href="/dashboard"
                className={`transition-colors hover:text-foreground/80 ${
                  location === "/dashboard" ? "text-foreground" : "text-foreground/60"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/templates"
                className={`transition-colors hover:text-foreground/80 ${
                  location.startsWith("/templates") ? "text-foreground" : "text-foreground/60"
                }`}
              >
                Templates
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 text-xs font-mono text-muted-foreground bg-secondary/50 px-2 py-1 rounded">
              <Server className="h-3 w-3" />
              <span>API: {health?.status === 'ok' ? <span className="text-green-500">Operational</span> : <span className="text-yellow-500">Checking...</span>}</span>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border/40 py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row max-w-screen-2xl">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by builders, for builders.
          </p>
        </div>
      </footer>
    </div>
  );
}
