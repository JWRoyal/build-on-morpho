import { useState } from "react";
import { LayoutTemplate, Search } from "lucide-react";
import { useListTemplates } from "@workspace/api-client-react";
import { TemplateCard } from "@/components/template-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const CATEGORIES = ["All", "FRONTEND", "BACKEND", "INFRASTRUCTURE", "ANALYTICS"];

export function Templates() {
  const { data: templates, isLoading } = useListTemplates();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = templates?.filter((t) => {
    const matchesSearch =
      search === "" ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.tags?.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = activeCategory === "All" || t.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="border-b border-border/40 bg-card/20">
        <div className="container max-w-screen-2xl py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-primary uppercase tracking-widest mb-3">
                {isLoading ? "…" : `${templates?.length ?? 0} templates`}
              </p>
              <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <LayoutTemplate className="h-5 w-5 text-primary" />
                </div>
                Templates
              </h1>
              <p className="text-muted-foreground font-mono text-sm mt-3 max-w-2xl">
                {"// Production-ready integrations and boilerplates for Morpho protocol."}
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates…"
                className="pl-9 font-mono text-sm bg-background/50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Category filter */}
          <div className="flex flex-wrap items-center gap-2 mt-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded font-mono text-xs transition-colors border ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "text-muted-foreground border-border/50 hover:text-foreground hover:border-border"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container max-w-screen-2xl py-10 flex-1">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-[240px] w-full rounded-lg" />
            ))}
          </div>
        ) : filtered?.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((template) => (
              <TemplateCard key={template.slug} template={template} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-14 h-14 rounded-xl bg-card border border-border/50 flex items-center justify-center mb-4">
              <LayoutTemplate className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No templates found</h3>
            <p className="text-muted-foreground font-mono text-sm">
              {search ? `No results for "${search}"` : "Check back later for new templates."}
            </p>
            {search && (
              <button
                onClick={() => { setSearch(""); setActiveCategory("All"); }}
                className="mt-4 text-xs font-mono text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
