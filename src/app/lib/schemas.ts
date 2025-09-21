import { z } from 'zod';

export const BillItemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  quantity: z.coerce.number().min(0.001, 'Quantity must be greater than 0'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
});

export const DailyBillSchema = z.object({
  items: z.array(BillItemSchema).min(1, 'At least one item is required'),
});

export type DailyBillInput = z.infer<typeof DailyBillSchema>;
export type BillItemInput = z.infer<typeof BillItemSchema>;
