import { z } from 'zod';

export const PricingInputSchema = z.object({
  basaStockLevel: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0, "Stock can't be negative"),
  prawnsSmallStockLevel: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0, "Stock can't be negative"),
  prawnsBigStockLevel: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0, "Stock can't be negative"),
  seasonalDemand: z.enum(['low', 'medium', 'high']),
  competitorPricingBasa: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0.01, 'Price must be positive'),
  competitorPricingPrawnsSmall: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0.01, 'Price must be positive'),
  competitorPricingPrawnsBig: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .min(0.01, 'Price must be positive'),
});

export type PricingInput = z.infer<typeof PricingInputSchema>;

export const DailyBillSchema = z.object({
  hotelPhoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^\+?[0-9\s-]{7,20}$/, 'Enter a valid phone number'),
  basaQuantity: z.coerce.number().min(0),
  basaPrice: z.coerce.number().min(0),
  prawnsSmallQuantity: z.coerce.number().min(0),
  prawnsSmallPrice: z.coerce.number().min(0),
  prawnsBigQuantity: z.coerce.number().min(0),
  prawnsBigPrice: z.coerce.number().min(0),
});

export type DailyBillInput = z.infer<typeof DailyBillSchema>;
