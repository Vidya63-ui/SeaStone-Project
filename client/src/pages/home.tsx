import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Search, Sparkles, Loader2, AlertCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ComparisonView } from "@/components/comparison-view";
import type { Optimization } from "@shared/schema";

const asinFormSchema = z.object({
  asin: z.string()
    .min(10, "ASIN must be exactly 10 characters")
    .max(10, "ASIN must be exactly 10 characters")
    .regex(/^[A-Z0-9]{10}$/i, "ASIN must be 10 alphanumeric characters")
    .transform(val => val.toUpperCase()),
});

type AsinFormData = z.infer<typeof asinFormSchema>;

export default function Home() {
  const { toast } = useToast();
  const [result, setResult] = useState<Optimization | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<AsinFormData>({
    resolver: zodResolver(asinFormSchema),
    defaultValues: {
      asin: "",
    },
  });

  const optimizeMutation = useMutation({
    mutationFn: async (data: AsinFormData) => {
      const response = await apiRequest("POST", "/api/optimize", data);
      return response as Optimization;
    },
    onSuccess: (data) => {
      setResult(data);
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["/api/optimizations"] });
      toast({
        title: "Optimization Complete",
        description: "Your product listing has been optimized successfully.",
      });
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to optimize listing. Please try again.");
      setResult(null);
      toast({
        title: "Optimization Failed",
        description: err.message || "An error occurred while optimizing the listing.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AsinFormData) => {
    setError(null);
    optimizeMutation.mutate(data);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    form.reset();
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background" data-testid="home-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result && (
          <div className="flex flex-col items-center justify-center pt-16" data-testid="input-section">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Sparkles className="h-10 w-10 text-primary" />
                <h1 className="text-3xl font-semibold text-foreground" data-testid="heading-main">Amazon Listing Optimizer</h1>
              </div>
              <p className="text-muted-foreground text-lg max-w-xl" data-testid="text-description">
                Transform your Amazon product listings with AI-powered optimization.
                Get better titles, bullet points, and descriptions in seconds.
              </p>
            </div>

            <Card className="w-full max-w-2xl" data-testid="card-asin-input">
              <CardContent className="p-8">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-optimize">
                    <FormField
                      control={form.control}
                      name="asin"
                      render={({ field }) => (
                        <FormItem>
                          <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter Amazon ASIN (e.g., B07H65KP63)"
                                className="pl-12 h-14 text-lg font-mono"
                                data-testid="input-asin"
                                disabled={optimizeMutation.isPending}
                              />
                            </FormControl>
                          </div>
                          <FormMessage data-testid="text-asin-error" />
                          <p className="text-sm text-muted-foreground mt-2" data-testid="text-asin-helper">
                            Enter the 10-character Amazon Standard Identification Number
                          </p>
                        </FormItem>
                      )}
                    />

                    {error && (
                      <Alert variant="destructive" data-testid="alert-error">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-12 text-base"
                      disabled={optimizeMutation.isPending}
                      data-testid="button-optimize"
                    >
                      {optimizeMutation.isPending ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Optimizing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-5 w-5" />
                          <span>Optimize Listing</span>
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl" data-testid="features-grid">
              <div className="text-center p-6" data-testid="feature-fetch">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium text-foreground mb-2">Fetch Product Data</h3>
                <p className="text-sm text-muted-foreground">
                  Automatically extract titles, bullet points, and descriptions from Amazon
                </p>
              </div>
              <div className="text-center p-6" data-testid="feature-ai">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium text-foreground mb-2">AI Optimization</h3>
                <p className="text-sm text-muted-foreground">
                  Get improved, keyword-rich content optimized for conversions
                </p>
              </div>
              <div className="text-center p-6" data-testid="feature-history">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-medium text-foreground mb-2">Track History</h3>
                <p className="text-sm text-muted-foreground">
                  Save and compare optimization results over time
                </p>
              </div>
            </div>

            <Alert className="mt-8 max-w-2xl" data-testid="alert-info">
              <Info className="h-4 w-4" />
              <AlertDescription>
                This tool uses AI to generate optimized content. Results may be based on sample data if Amazon scraping is blocked.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {result && (
          <div className="space-y-6" data-testid="results-section">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-foreground" data-testid="heading-results">Optimization Results</h2>
                <p className="text-muted-foreground" data-testid="text-result-asin">
                  ASIN: <span className="font-mono">{result.asin}</span>
                </p>
              </div>
              <Button variant="outline" onClick={handleReset} data-testid="button-new-optimization">
                New Optimization
              </Button>
            </div>
            <ComparisonView optimization={result} />
          </div>
        )}
      </div>
    </div>
  );
}
