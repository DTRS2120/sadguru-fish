'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PricingOptimizer from '@/components/pricing-optimizer';
import DailyBillForm from '@/components/daily-bill-form';
import BillHistoryTable from '@/components/bill-history-table';
import type { Bill } from '@/lib/types';
import type { SuggestOptimalPricingOutput } from '@/ai/flows/suggest-optimal-pricing';
import { Card, CardContent } from '@/components/ui/card';

export default function Home() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [nextBillNumber, setNextBillNumber] = useState(1);
  const [suggestedPrices, setSuggestedPrices] =
    useState<SuggestOptimalPricingOutput | null>(null);

  const addBill = (
    newBillData: Omit<Bill, 'id' | 'billNumber' | 'date' | 'grandTotal'>
  ) => {
    const grandTotal =
      newBillData.items.basa.total +
      newBillData.items.prawnsSmall.total +
      newBillData.items.prawnsBig.total;

    const newBill: Bill = {
      id: Date.now(),
      billNumber: `AB-${String(nextBillNumber).padStart(4, '0')}`,
      date: new Date().toISOString(),
      ...newBillData,
      grandTotal,
    };
    setBills(prevBills => [newBill, ...prevBills]);
    setNextBillNumber(prev => prev + 1);
  };

  return (
    <Tabs defaultValue="dashboard" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
        <TabsTrigger value="history">Bill History</TabsTrigger>
      </TabsList>
      <TabsContent value="dashboard">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-6">
          <div className="lg:col-span-3">
            <DailyBillForm
              addBill={addBill}
              nextBillNumber={nextBillNumber}
              suggestedPrices={suggestedPrices}
            />
          </div>
          <div className="lg:col-span-2">
            <PricingOptimizer onPricesSuggested={setSuggestedPrices} />
          </div>
        </div>
      </TabsContent>
      <TabsContent value="history">
        <Card className="mt-6">
          <CardContent className="pt-6">
            <BillHistoryTable bills={bills} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
