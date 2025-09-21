'use server';

import {
  suggestOptimalPricing,
  type SuggestOptimalPricingInput,
  type SuggestOptimalPricingOutput,
} from '@/ai/flows/suggest-optimal-pricing';

export async function getPriceSuggestions(
  input: SuggestOptimalPricingInput
): Promise<SuggestOptimalPricingOutput> {
  try {
    const result = await suggestOptimalPricing(input);
    return result;
  } catch (error) {
    console.error('Error getting price suggestions:', error);
    throw new Error('Failed to fetch AI price suggestions. Please try again.');
  }
}
