import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Clock, Tag, ChevronLeft, Terminal, Copy, Check } from "lucide-react";
import { useGetTemplate } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function TemplateDetail() {
  const params = useParams();
  const slug = params.slug;

  const { data: template, isLoading, error } = useGetTemplate(slug || "", {
    query: { enabled: !!slug, queryKey: ['template', slug] }
  });

  if (error) {
    return (
      <div className="container max-w-screen-2xl py-24 text-center">
        <h1 className="text-4xl font-bold text-destructive mb-4">Error loading template</h1>
        <p className="text-muted-foreground font-mono">Template not found or server error.</p>
        <Link href="/templates">
          <Button variant="outline" className="mt-8">Back to Templates</Button>
        </Link>
      </div>
    );
  }

  if (isLoading || !template) {
    return (
      <div className="container max-w-screen-2xl py-12">
        <Skeleton className="h-8 w-24 mb-8" />
        <Skeleton className="h-12 w-2/3 mb-4" />
        <Skeleton className="h-6 w-1/3 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Skeleton className="h-[400px] w-full" />
          </div>
          <div>
            <Skeleton className="h-[300px] w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-screen-2xl py-12">
      <Link href="/templates" className="inline-flex items-center text-sm font-mono text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ChevronLeft className="mr-2 h-4 w-4" /> Back to Templates
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="outline" className="font-mono text-xs uppercase bg-primary/10 text-primary border-primary/20">
                {template.category}
              </Badge>
              <Badge variant="outline" className="font-mono text-xs uppercase">
                {template.difficulty}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">{template.title}</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              {template.description}
            </p>
          </div>

          <div className="prose prose-invert max-w-none prose-pre:bg-card prose-pre:border prose-pre:border-border/50 prose-headings:tracking-tight prose-a:text-primary">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {template.readme}
            </ReactMarkdown>
          </div>
        </div>

        <div className="space-y-8">
          <div className="p-6 rounded-lg border border-border/50 bg-card/30">
            <h3 className="font-bold uppercase tracking-wider text-sm mb-6 flex items-center text-muted-foreground">
              <Terminal className="mr-2 h-4 w-4" /> Setup Info
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-border/40">
                <span className="text-sm text-muted-foreground font-mono">Time to setup</span>
                <span className="font-mono flex items-center text-foreground">
                  <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                  {template.setupTime}
                </span>
              </div>
              <div className="pt-2">
                <span className="text-sm text-muted-foreground font-mono block mb-3">Tags</span>
                <div className="flex flex-wrap gap-2">
                  {template.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="bg-secondary/50 font-mono text-xs">
                      <Tag className="mr-1 h-3 w-3" /> {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {template.files && template.files.length > 0 && (
            <div className="rounded-lg border border-border/50 overflow-hidden bg-card/30">
              <div className="px-4 py-3 border-b border-border/50 bg-background/50">
                <h3 className="font-bold text-sm font-mono flex items-center">
                  Source Code
                </h3>
              </div>
              <Tabs defaultValue={template.files[0].path} className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b border-border/50 bg-transparent px-2 h-auto flex-wrap">
                  {template.files.map(file => (
                    <TabsTrigger 
                      key={file.path} 
                      value={file.path}
                      className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2 font-mono text-xs"
                    >
                      {file.path}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {template.files.map(file => (
                  <TabsContent key={file.path} value={file.path} className="m-0 border-none outline-none">
                    <CodeViewer content={file.content} language={file.language} />
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CodeViewer({ content, language }: { content: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = content.split('\n');

  return (
    <div className="relative group bg-[#0d0d0d] font-mono text-sm leading-relaxed overflow-x-auto">
      <Button 
        size="icon" 
        variant="ghost" 
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 bg-background/80 backdrop-blur"
        onClick={handleCopy}
      >
        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
      </Button>
      <div className="p-4 table min-w-full">
        {lines.map((line, i) => (
          <div key={i} className="table-row">
            <div className="table-cell text-right select-none pr-4 text-muted-foreground/40 w-8">{i + 1}</div>
            <div className="table-cell whitespace-pre text-gray-300">{line || ' '}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
