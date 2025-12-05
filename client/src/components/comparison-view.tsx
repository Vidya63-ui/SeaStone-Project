import { useState } from "react";
import { Check, Copy, Sparkles, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { Optimization } from "@shared/schema";

interface ComparisonViewProps {
  optimization: Optimization;
}

export function ComparisonView({ optimization }: ComparisonViewProps) {
  const { toast } = useToast();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const originalBullets = optimization.originalBulletPoints || [];
  const optimizedBullets = optimization.optimizedBulletPoints || [];
  const keywords = optimization.keywords || [];

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      toast({
        title: "Copied!",
        description: `${fieldName} has been copied to clipboard.`,
      });
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Could not copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const CopyButton = ({ text, fieldName }: { text: string; fieldName: string }) => (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => copyToClipboard(text, fieldName)}
      className="shrink-0"
      data-testid={`button-copy-${fieldName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {copiedField === fieldName ? (
        <Check className="h-4 w-4 text-chart-2" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="comparison-view">
      <Card className="bg-muted/30" data-testid="card-original">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg" data-testid="heading-original">
            <Package className="h-5 w-5 text-muted-foreground" />
            Original Listing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div data-testid="section-original-title">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Title</h4>
            <p className="text-sm text-foreground leading-relaxed" data-testid="text-original-title">
              {optimization.originalTitle || "No title available"}
            </p>
          </div>

          <div data-testid="section-original-bullets">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Bullet Points</h4>
            <ul className="space-y-2" data-testid="list-original-bullets">
              {originalBullets.length > 0 ? (
                originalBullets.map((bullet, index) => (
                  <li key={index} className="text-sm text-foreground flex gap-2" data-testid={`text-original-bullet-${index}`}>
                    <span className="text-muted-foreground shrink-0">•</span>
                    <span>{bullet}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted-foreground">No bullet points available</li>
              )}
            </ul>
          </div>

          <div data-testid="section-original-description">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Description</h4>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap" data-testid="text-original-description">
              {optimization.originalDescription || "No description available"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-accent/30 border-primary/20" data-testid="card-optimized">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg" data-testid="heading-optimized">
            <Sparkles className="h-5 w-5 text-primary" />
            AI-Optimized Listing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div data-testid="section-optimized-title">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Title</h4>
              <CopyButton text={optimization.optimizedTitle || ""} fieldName="Title" />
            </div>
            <p className="text-sm text-foreground leading-relaxed" data-testid="text-optimized-title">
              {optimization.optimizedTitle || "No optimized title available"}
            </p>
          </div>

          <div data-testid="section-optimized-bullets">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Bullet Points</h4>
              <CopyButton 
                text={optimizedBullets.map(b => `• ${b}`).join('\n')} 
                fieldName="Bullet Points" 
              />
            </div>
            <ul className="space-y-2" data-testid="list-optimized-bullets">
              {optimizedBullets.length > 0 ? (
                optimizedBullets.map((bullet, index) => (
                  <li key={index} className="text-sm text-foreground flex gap-2" data-testid={`text-optimized-bullet-${index}`}>
                    <span className="text-primary shrink-0">•</span>
                    <span>{bullet}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted-foreground">No optimized bullet points available</li>
              )}
            </ul>
          </div>

          <div data-testid="section-optimized-description">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Description</h4>
              <CopyButton text={optimization.optimizedDescription || ""} fieldName="Description" />
            </div>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap" data-testid="text-optimized-description">
              {optimization.optimizedDescription || "No optimized description available"}
            </p>
          </div>

          <div data-testid="section-keywords">
            <div className="flex items-start justify-between gap-2 mb-3">
              <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggested Keywords</h4>
              <CopyButton text={keywords.join(', ')} fieldName="Keywords" />
            </div>
            <div className="flex flex-wrap gap-2" data-testid="keywords-container">
              {keywords.length > 0 ? (
                keywords.map((keyword, index) => (
                  <Badge key={index} variant="secondary" data-testid={`badge-keyword-${index}`}>
                    {keyword}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">No keywords available</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
