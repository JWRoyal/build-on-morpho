import { Link } from "wouter";
import { Clock, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Template } from "@workspace/api-client-react/src/generated/api.schemas";

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Link href={`/templates/${template.slug}`}>
      <div className="group h-full flex flex-col rounded-xl border border-border/50 bg-card/20 hover:bg-card/50 hover:border-border/80 transition-all cursor-pointer p-5">
        <div className="flex items-start justify-between mb-3">
          <Badge
            variant="outline"
            className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground border-border/50 bg-background/40"
          >
            {template.category}
          </Badge>
          <DifficultyBadge difficulty={template.difficulty} />
        </div>

        <h3 className="font-bold text-base tracking-tight mb-2 group-hover:text-primary transition-colors">
          {template.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 flex-1 mb-4">
          {template.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {template.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded font-mono text-[11px] bg-secondary/40 text-muted-foreground border border-border/30"
            >
              {tag}
            </span>
          ))}
          {template.tags.length > 3 && (
            <span className="px-2 py-0.5 rounded font-mono text-[11px] bg-secondary/40 text-muted-foreground border border-border/30">
              +{template.tags.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border/30">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
            <Clock className="h-3.5 w-3.5" />
            {template.setupTime}
          </div>
          <span className="text-xs font-mono text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
            View details <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const styles: Record<string, string> = {
    beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
    intermediate: "bg-amber-500/10 text-amber-400 border-amber-500/25",
    advanced: "bg-red-500/10 text-red-400 border-red-500/25",
  };

  return (
    <Badge
      variant="outline"
      className={`${styles[difficulty.toLowerCase()] ?? "bg-muted text-muted-foreground"} font-mono text-[10px] uppercase tracking-wider`}
    >
      {difficulty}
    </Badge>
  );
}
