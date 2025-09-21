import { z } from 'zod';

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
