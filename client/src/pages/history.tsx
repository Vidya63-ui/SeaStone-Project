import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Clock, Search, Eye, Sparkles, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ComparisonView } from "@/components/comparison-view";
import type { Optimization } from "@shared/schema";

export default function History() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOptimization, setSelectedOptimization] = useState<Optimization | null>(null);

  const { data: optimizations, isLoading, error } = useQuery<Optimization[]>({
    queryKey: ["/api/optimizations"],
  });

  const filteredOptimizations = optimizations?.filter(opt =>
    opt.asin.toLowerCase().includes(searchQuery.toLowerCase()) ||
    opt.originalTitle.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (error) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-destructive">
            <CardContent className="p-8 text-center">
              <p className="text-destructive">Failed to load optimization history. Please try again later.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-foreground flex items-center gap-3">
              <Clock className="h-7 w-7 text-primary" />
              Optimization History
            </h1>
            <p className="text-muted-foreground mt-1">
              {isLoading ? "Loading..." : `${filteredOptimizations.length} optimization${filteredOptimizations.length !== 1 ? 's' : ''} found`}
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by ASIN or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-history"
            />
          </div>
        </div>

        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-12 w-12 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-full max-w-md" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                    <Skeleton className="h-9 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && filteredOptimizations.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No optimizations yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Start by entering an ASIN on the main page to optimize your first product listing.
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && filteredOptimizations.length > 0 && (
          <div className="space-y-4">
            {filteredOptimizations.map((opt) => (
              <Card key={opt.id} className="hover-elevate transition-all duration-200" data-testid={`card-optimization-${opt.id}`}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <Sparkles className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-sm font-medium text-foreground">{opt.asin}</span>
                          <Badge variant="secondary" className="text-xs">
                            {opt.keywords.length} keywords
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground line-clamp-1 mb-1">
                          {opt.optimizedTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(opt.createdAt), "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOptimization(opt)}
                      className="shrink-0"
                      data-testid={`button-view-${opt.id}`}
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={!!selectedOptimization} onOpenChange={() => setSelectedOptimization(null)}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Optimization Details - {selectedOptimization?.asin}
              </DialogTitle>
            </DialogHeader>
            {selectedOptimization && (
              <ComparisonView optimization={selectedOptimization} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
