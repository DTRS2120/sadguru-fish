'use client';

import { useForm, useWatch, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2, Send, PlusCircle, Trash2 } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';

interface DailyBillFormProps {
  addBill: (bill: DailyBillInput) => void;
  nextBillNumber: number;
}

export default function DailyBillForm({
  addBill,
  nextBillNumber,
}: DailyBillFormProps) {
  const { toast } = useToast();

  const form = useForm<DailyBillInput>({
    resolver: zodResolver(DailyBillSchema),
    defaultValues: {
      hotelPhoneNumber: '',
      items: [
        { name: 'Basa', quantity: undefined, price: 250 },
        { name: 'Prawns (Small)', quantity: undefined, price: 530 },
        { name: 'Prawns (Big)', quantity: undefined, price: 580 },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const watchItems = useWatch({
    control: form.control,
    name: 'items',
  });

  const grandTotal =
    watchItems?.reduce(
      (total, item) => total + (item.quantity || 0) * (item.price || 0),
      0
    ) || 0;

  function onSubmit(values: DailyBillInput) {
    // Filter out items with 0 quantity before submitting
    const submittedValues = {
      ...values,
      items: values.items.filter(item => item.quantity && item.quantity > 0),
    };

    if (submittedValues.items.length === 0) {
      form.setError('items', { type: 'manual', message: 'Please add at least one item with a quantity.' });
      return;
    }

    addBill(submittedValues);
    toast({
      title: 'Bill Generated',
      description: `Bill AB-${String(nextBillNumber).padStart(
        4,
        '0'
      )} created successfully.`,
    });
    form.reset();
  }
  
  const addNewItem = () => {
    append({ name: '', quantity: undefined, price: undefined });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <FilePlus2 className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Generate Daily Bill</CardTitle>
        </div>
        <CardDescription>
          Fill in the details to create a new bill. Bill No:{' '}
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
                    <Input placeholder="Enter hotel phone number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <div className="grid grid-cols-12 gap-x-2 gap-y-1 text-sm font-medium text-muted-foreground">
              <div className="col-span-12 md:col-span-4">Item Name</div>
              <div className="col-span-6 md:col-span-3">Quantity (kg)</div>
              <div className="col-span-6 md:col-span-3">Price/kg (₹)</div>
              <div className="col-span-12 md:col-span-2 text-right">Total (₹)</div>
            </div>

            {fields.map((field, index) => {
              const item = watchItems?.[index];
              const total = (item?.quantity || 0) * (item?.price || 0);
              return (
                <div key={field.id} className="grid grid-cols-12 gap-x-2 gap-y-2 items-start">
                  <div className="col-span-12 md:col-span-4">
                    <FormField
                      control={form.control}
                      name={`items.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="e.g., Surmai" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-6 md:col-span-3">
                     <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input type="number" placeholder="0.0" {...field} value={field.value ?? ''} />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                   <div className="col-span-6 md:col-span-3">
                     <FormField
                      control={form.control}
                      name={`items.${index}.price`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input type="number" placeholder="0.00" {...field} value={field.value ?? ''}/>
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-10 md:col-span-1 flex items-center justify-end font-medium pt-2">
                    ₹{total.toFixed(2)}
                  </div>
                  <div className="col-span-2 md:col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
             {form.formState.errors.items?.message && (
                <p className="text-sm font-medium text-destructive">{form.formState.errors.items.message}</p>
             )}

            <Button
              type="button"
              variant="outline"
              onClick={addNewItem}
              className="w-full"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add another Item
            </Button>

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
              Generate Bill
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
