import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Clock, Search, Eye, Sparkles, Package, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
    opt.originalTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    opt.optimizedTitle.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (error) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background" data-testid="history-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive" data-testid="alert-error">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Failed to load optimization history. Please try again later.</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background" data-testid="history-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-foreground flex items-center gap-3" data-testid="heading-history">
              <Clock className="h-7 w-7 text-primary" />
              Optimization History
            </h1>
            <p className="text-muted-foreground mt-1" data-testid="text-count">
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
          <Card data-testid="loading-skeleton">
            <CardContent className="p-0">
              <div className="space-y-4 p-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-5 flex-1" />
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {!isLoading && filteredOptimizations.length === 0 && (
          <Card data-testid="empty-state">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2" data-testid="text-empty-title">No optimizations yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto" data-testid="text-empty-description">
                Start by entering an ASIN on the main page to optimize your first product listing.
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && filteredOptimizations.length > 0 && (
          <Card data-testid="history-table-container">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table data-testid="table-history">
                  <TableHeader className="sticky top-0 bg-card z-10">
                    <TableRow>
                      <TableHead className="w-[120px]" data-testid="table-head-asin">ASIN</TableHead>
                      <TableHead data-testid="table-head-original">Original Title</TableHead>
                      <TableHead data-testid="table-head-optimized">Optimized Title</TableHead>
                      <TableHead className="w-[100px]" data-testid="table-head-keywords">Keywords</TableHead>
                      <TableHead className="w-[160px]" data-testid="table-head-date">Date</TableHead>
                      <TableHead className="w-[100px]" data-testid="table-head-actions">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOptimizations.map((opt, index) => (
                      <TableRow 
                        key={opt.id} 
                        className={index % 2 === 1 ? "bg-muted/30" : ""}
                        data-testid={`table-row-${opt.id}`}
                      >
                        <TableCell className="font-mono text-sm" data-testid={`cell-asin-${opt.id}`}>
                          {opt.asin}
                        </TableCell>
                        <TableCell className="max-w-[200px]" data-testid={`cell-original-title-${opt.id}`}>
                          <p className="truncate text-sm text-muted-foreground">{opt.originalTitle}</p>
                        </TableCell>
                        <TableCell className="max-w-[200px]" data-testid={`cell-optimized-title-${opt.id}`}>
                          <p className="truncate text-sm">{opt.optimizedTitle}</p>
                        </TableCell>
                        <TableCell data-testid={`cell-keywords-${opt.id}`}>
                          <Badge variant="secondary" className="text-xs">
                            {opt.keywords.length}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground" data-testid={`cell-date-${opt.id}`}>
                          {format(new Date(opt.createdAt), "MMM d, yyyy h:mm a")}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedOptimization(opt)}
                            data-testid={`button-view-${opt.id}`}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        <Dialog open={!!selectedOptimization} onOpenChange={() => setSelectedOptimization(null)}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto" data-testid="dialog-optimization-details">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2" data-testid="dialog-title">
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
