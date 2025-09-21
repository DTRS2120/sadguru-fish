'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting optimal pricing for fish types.
 *
 * The flow considers real-time factors such as stock levels, seasonal demand, and competitor pricing
 * to maximize profitability. It exports the SuggestOptimalPricingInput and SuggestOptimalPricingOutput types,
 * as well as the suggestOptimalPricing function to trigger the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalPricingInputSchema = z.object({
  basaStockLevel: z.number().describe('Current stock level of Basa fish.'),
  prawnsSmallStockLevel: z
    .number()
    .describe('Current stock level of small Prawns.'),
  prawnsBigStockLevel: z.number().describe('Current stock level of big Prawns.'),
  seasonalDemand: z
    .string()
    .describe(
      'Current seasonal demand (high, medium, low) affecting fish pricing.'
    ),
  competitorPricingBasa: z
    .number()
    .describe('Competitor pricing for Basa fish.'),
  competitorPricingPrawnsSmall: z
    .number()
    .describe('Competitor pricing for small Prawns.'),
  competitorPricingPrawnsBig: z
    .number()
    .describe('Competitor pricing for big Prawns.'),
});
export type SuggestOptimalPricingInput = z.infer<
  typeof SuggestOptimalPricingInputSchema
>;

const SuggestOptimalPricingOutputSchema = z.object({
  suggestedPriceBasa: z
    .number()
    .describe('Suggested optimal price for Basa fish.'),
  suggestedPricePrawnsSmall: z
    .number()
    .describe('Suggested optimal price for small Prawns.'),
  suggestedPricePrawnsBig: z
    .number()
    .describe('Suggested optimal price for big Prawns.'),
});
export type SuggestOptimalPricingOutput = z.infer<
  typeof SuggestOptimalPricingOutputSchema
>;

export async function suggestOptimalPricing(
  input: SuggestOptimalPricingInput
): Promise<SuggestOptimalPricingOutput> {
  return suggestOptimalPricingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalPricingPrompt',
  input: {schema: SuggestOptimalPricingInputSchema},
  output: {schema: SuggestOptimalPricingOutputSchema},
  prompt: `You are an expert pricing strategist for a fish business.

  Based on the following factors, suggest optimal pricing for Basa, Prawns (small), and Prawns (big) fish:

  - Basa Stock Level: {{{basaStockLevel}}}
  - Prawns (small) Stock Level: {{{prawnsSmallStockLevel}}}
  - Prawns (big) Stock Level: {{{prawnsBigStockLevel}}}
  - Seasonal Demand: {{{seasonalDemand}}}
  - Competitor Pricing for Basa: {{{competitorPricingBasa}}}
  - Competitor Pricing for Prawns (small): {{{competitorPricingPrawnsSmall}}}
  - Competitor Pricing for Prawns (big): {{{competitorPricingPrawnsBig}}}

  Provide the suggested prices to maximize profitability, considering the above factors.
  Ensure that the suggested prices are competitive and attractive to customers.
  Set the suggestedPriceBasa, suggestedPricePrawnsSmall, and suggestedPricePrawnsBig output fields appropriately.
  `,
});

const suggestOptimalPricingFlow = ai.defineFlow(
  {
    name: 'suggestOptimalPricingFlow',
    inputSchema: SuggestOptimalPricingInputSchema,
    outputSchema: SuggestOptimalPricingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
