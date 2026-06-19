import { Link } from "wouter";
import { Clock, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Template } from "@workspace/api-client-react/src/generated/api.schemas";

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Link href={`/templates/${template.slug}`}>
      <Card className="h-full flex flex-col hover-elevate transition-all cursor-pointer bg-card/50 hover:bg-card border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <Badge variant="outline" className="font-mono text-xs text-muted-foreground uppercase bg-background/50">
              {template.category}
            </Badge>
            <DifficultyBadge difficulty={template.difficulty} />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">{template.title}</CardTitle>
          <CardDescription className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">
            {template.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="flex flex-wrap gap-2">
            {template.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="secondary" className="bg-secondary/50 hover:bg-secondary/80 text-xs font-mono">
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge variant="secondary" className="bg-secondary/50 text-xs font-mono">
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>
        </CardContent>
        <CardFooter className="pt-4 border-t border-border/30 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-2" />
            <span className="font-mono">{template.setupTime}</span>
          </div>
          <span className="text-primary font-mono font-bold text-xs uppercase tracking-wider hover:underline">
            View Details -{">"}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const getBadgeStyles = () => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case 'intermediate':
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case 'advanced':
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Badge variant="outline" className={`${getBadgeStyles()} font-mono uppercase text-[10px] tracking-wider`}>
      {difficulty}
    </Badge>
  );
}
