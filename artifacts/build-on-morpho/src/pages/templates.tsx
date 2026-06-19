import { useState } from "wouter/preact";
import { LayoutTemplate } from "lucide-react";
import { useListTemplates } from "@workspace/api-client-react";
import { TemplateCard } from "@/components/template-card";
import { Skeleton } from "@/components/ui/skeleton";

export function Templates() {
  const { data: templates, isLoading } = useListTemplates();

  return (
    <div className="container max-w-screen-2xl py-12">
      <div className="mb-12 border-b border-border/40 pb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-4 flex items-center">
          <LayoutTemplate className="mr-3 h-8 w-8 text-primary" />
          Templates
        </h1>
        <p className="text-muted-foreground font-mono text-lg max-w-3xl">
          {"// A curated collection of production-ready integrations and boilerplates for Morpho protocol."}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-[250px] w-full bg-card" />
          ))}
        </div>
      ) : templates?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map(template => (
            <TemplateCard key={template.slug} template={template} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-lg bg-card/20">
          <LayoutTemplate className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">No templates found</h3>
          <p className="text-muted-foreground font-mono text-sm">Check back later for new templates.</p>
        </div>
      )}
    </div>
  );
}
