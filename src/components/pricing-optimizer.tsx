'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Wand2, Loader2, DollarSign } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type PricingInput, PricingInputSchema } from '@/app/lib/schemas';
import { getPriceSuggestions } from '@/app/lib/actions';
import type { SuggestOptimalPricingOutput } from '@/ai/flows/suggest-optimal-pricing';
import { useToast } from '@/hooks/use-toast';

interface PricingOptimizerProps {
  onPricesSuggested: (prices: SuggestOptimalPricingOutput) => void;
}

export default function PricingOptimizer({
  onPricesSuggested,
}: PricingOptimizerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedPrices, setSuggestedPrices] =
    useState<SuggestOptimalPricingOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<PricingInput>({
    resolver: zodResolver(PricingInputSchema),
    defaultValues: {
      basaStockLevel: 100,
      prawnsSmallStockLevel: 80,
      prawnsBigStockLevel: 50,
      seasonalDemand: 'medium',
      competitorPricingBasa: 250,
      competitorPricingPrawnsSmall: 400,
      competitorPricingPrawnsBig: 600,
    },
  });

  async function onSubmit(values: PricingInput) {
    setIsLoading(true);
    setSuggestedPrices(null);
    try {
      const result = await getPriceSuggestions(values);
      setSuggestedPrices(result);
      onPricesSuggested(result);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Wand2 className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Intelligent Pricing</CardTitle>
        </div>
        <CardDescription>
          Get AI-powered price recommendations for your fish.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="basaStockLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Basa Stock (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="competitorPricingBasa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Competitor Basa (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 250" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prawnsSmallStockLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Small Prawns Stock (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 80" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="competitorPricingPrawnsSmall"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Competitor Sm. Prawns (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 400" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prawnsBigStockLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Big Prawns Stock (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="competitorPricingPrawnsBig"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Competitor Lg. Prawns (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 600" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="seasonalDemand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Seasonal Demand</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select demand level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col items-stretch gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Suggest Prices
            </Button>

            {suggestedPrices && (
              <Card className="bg-secondary/50">
                <CardHeader>
                  <CardTitle className="text-lg font-headline">
                    AI Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Basa:</span>
                    <span className="font-bold text-lg flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {suggestedPrices.suggestedPriceBasa.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Prawns (Small):
                    </span>
                    <span className="font-bold text-lg flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {suggestedPrices.suggestedPricePrawnsSmall.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Prawns (Big):
                    </span>
                    <span className="font-bold text-lg flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {suggestedPrices.suggestedPricePrawnsBig.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
