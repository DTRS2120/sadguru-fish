'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2, Send, Fish, Anchor, Sparkles } from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
import { DailyBillSchema, type DailyBillInput } from '@/app/lib/schemas';
import type { Bill } from '@/app/lib/types';
import type { SuggestOptimalPricingOutput } from '@/ai/flows/suggest-optimal-pricing';
import { useToast } from '@/hooks/use-toast';

interface DailyBillFormProps {
  addBill: (
    bill: Omit<Bill, 'id' | 'billNumber' | 'date' | 'grandTotal'>
  ) => void;
  nextBillNumber: number;
  suggestedPrices: SuggestOptimalPricingOutput | null;
}

export default function DailyBillForm({
  addBill,
  nextBillNumber,
  suggestedPrices,
}: DailyBillFormProps) {
  const { toast } = useToast();

  const form = useForm<DailyBillInput>({
    resolver: zodResolver(DailyBillSchema),
    defaultValues: {
      hotelPhoneNumber: '',
      basaQuantity: 0,
      basaPrice: 250,
      prawnsSmallQuantity: 0,
      prawnsSmallPrice: 400,
      prawnsBigQuantity: 0,
      prawnsBigPrice: 600,
    },
  });

  const watchFields = useWatch({ control: form.control });

  const basaTotal = (watchFields.basaQuantity || 0) * (watchFields.basaPrice || 0);
  const prawnsSmallTotal =
    (watchFields.prawnsSmallQuantity || 0) * (watchFields.prawnsSmallPrice || 0);
  const prawnsBigTotal =
    (watchFields.prawnsBigQuantity || 0) * (watchFields.prawnsBigPrice || 0);
  const grandTotal = basaTotal + prawnsSmallTotal + prawnsBigTotal;

  function onSubmit(values: DailyBillInput) {
    const billData = {
      hotelPhoneNumber: values.hotelPhoneNumber,
      items: {
        basa: {
          quantity: values.basaQuantity,
          pricePerKg: values.basaPrice,
          total: values.basaQuantity * values.basaPrice,
        },
        prawnsSmall: {
          quantity: values.prawnsSmallQuantity,
          pricePerKg: values.prawnsSmallPrice,
          total: values.prawnsSmallQuantity * values.prawnsSmallPrice,
        },
        prawnsBig: {
          quantity: values.prawnsBigQuantity,
          pricePerKg: values.prawnsBigPrice,
          total: values.prawnsBigQuantity * values.prawnsBigPrice,
        },
      },
    };
    addBill(billData);
    toast({
      title: 'Bill Generated',
      description: `Bill AB-${String(nextBillNumber).padStart(4, '0')} created and sent via SMS.`,
    });
    form.reset();
  }

  const applySuggestedPrices = () => {
    if (suggestedPrices) {
      form.setValue('basaPrice', suggestedPrices.suggestedPriceBasa, { shouldValidate: true });
      form.setValue('prawnsSmallPrice', suggestedPrices.suggestedPricePrawnsSmall, { shouldValidate: true });
      form.setValue('prawnsBigPrice', suggestedPrices.suggestedPricePrawnsBig, { shouldValidate: true });
      toast({
        title: 'Prices Applied',
        description: 'AI-suggested prices have been applied to the form.',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <FilePlus2 className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Generate Daily Bill</CardTitle>
        </div>
        <CardDescription>
          Fill in the details to create and send a new bill. Bill No:{' '}
          {`AB-${String(nextBillNumber).padStart(4, '0')}`}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="hotelPhoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hotel Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter number to send SMS"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {suggestedPrices && (
                <Button type="button" variant="outline" size="sm" onClick={applySuggestedPrices} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" /> Apply AI Suggested Prices
                </Button>
            )}

            <Separator />
            
            {/* Items */}
            <div className="space-y-4">
              <ItemRow
                control={form.control}
                name="Basa"
                icon={<Fish className="w-5 h-5 text-primary" />}
                quantityFieldName="basaQuantity"
                priceFieldName="basaPrice"
                total={basaTotal}
              />
              <ItemRow
                control={form.control}
                name="Prawns (Small)"
                icon={<Anchor className="w-5 h-5 text-primary" />}
                quantityFieldName="prawnsSmallQuantity"
                priceFieldName="prawnsSmallPrice"
                total={prawnsSmallTotal}
              />
              <ItemRow
                control={form.control}
                name="Prawns (Big)"
                icon={<Anchor className="w-6 h-6 text-primary" />}
                quantityFieldName="prawnsBigQuantity"
                priceFieldName="prawnsBigPrice"
                total={prawnsBigTotal}
              />
            </div>
            
            <Separator />

            <div className="flex justify-end items-center text-xl font-bold">
              <span className="text-muted-foreground mr-4">Grand Total:</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={grandTotal <= 0}
            >
              <Send className="mr-2 h-4 w-4" />
              Generate & Send Bill
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

// Helper component for item rows
function ItemRow({
  control, name, icon, quantityFieldName, priceFieldName, total
}: {
  control: any;
  name: string;
  icon: React.ReactNode;
  quantityFieldName: keyof DailyBillInput;
  priceFieldName: keyof DailyBillInput;
  total: number;
}) {
  return (
    <div className="grid grid-cols-12 gap-2 items-center">
      <div className="col-span-12 md:col-span-4 flex items-center gap-2">
        {icon}
        <span className="font-medium">{name}</span>
      </div>
      <div className="col-span-6 md:col-span-2">
        <FormField
          control={control}
          name={quantityFieldName}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input type="number" placeholder="Qty (kg)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="col-span-6 md:col-span-3">
        <FormField
          control={control}
          name={priceFieldName}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input type="number" placeholder="Price/kg" {...field} />
              </FormControl>
               <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="col-span-12 md:col-span-3 text-right font-medium">
        <span>₹{total.toFixed(2)}</span>
      </div>
    </div>
  );
}
