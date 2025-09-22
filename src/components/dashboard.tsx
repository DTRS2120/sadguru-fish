'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DailyBillForm from '@/components/daily-bill-form';
import BillHistoryTable from '@/components/bill-history-table';
import type { Bill } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import type { DailyBillInput } from '@/app/lib/schemas';
import { useToast } from '@/hooks/use-toast';

const BILLS_STORAGE_KEY = 'sadguru-fish-bills';
const BILL_NUMBER_STORAGE_KEY = 'sadguru-fish-nextBillNumber';

export default function Dashboard() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [nextBillNumber, setNextBillNumber] = useState(1);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedBills = localStorage.getItem(BILLS_STORAGE_KEY);
      if (storedBills) {
        setBills(JSON.parse(storedBills));
      }

      const storedBillNumber = localStorage.getItem(BILL_NUMBER_STORAGE_KEY);
      if (storedBillNumber) {
        setNextBillNumber(parseInt(storedBillNumber, 10));
      }
    } catch (error) {
      console.error('Failed to load data from localStorage', error);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(BILLS_STORAGE_KEY, JSON.stringify(bills));
        localStorage.setItem(BILL_NUMBER_STORAGE_KEY, String(nextBillNumber));
      } catch (error) {
        console.error('Failed to save data to localStorage', error);
      }
    }
  }, [bills, nextBillNumber, isLoaded]);

  const handleEdit = (bill: Bill) => {
    setEditingBill(bill);
    setActiveTab('dashboard');
  };

  const handleDelete = (billId: number) => {
    setBills(prevBills => prevBills.filter(b => b.id !== billId));
    toast({
      title: 'Bill Deleted',
      description: 'The bill has been successfully deleted.',
    });
  };

  const handleDoneEditing = () => {
    setEditingBill(null);
    setActiveTab('history');
  };

  const handleSubmitBill = (newBillData: DailyBillInput, billId?: number) => {
    const itemsWithTotal = newBillData.items.map(item => ({
      name: item.name,
      quantity: item.quantity,
      pricePerKg: item.price,
      total: item.quantity * item.price,
    }));

    const grandTotal = itemsWithTotal.reduce(
      (sum, item) => sum + item.total,
      0
    );

    if (editingBill && billId) {
      // Update existing bill
      const updatedBill: Bill = {
        ...editingBill,
        items: itemsWithTotal,
        grandTotal,
      };
      setBills(bills.map(b => (b.id === billId ? updatedBill : b)));
      setEditingBill(null);
      setActiveTab('history');
    } else {
      // Add new bill
      const newBill: Bill = {
        id: Date.now(),
        billNumber: `${String(nextBillNumber).padStart(4, '0')}`,
        date: new Date().toISOString(),
        items: itemsWithTotal,
        grandTotal,
      };
      setBills(prevBills => [newBill, ...prevBills]);
      setNextBillNumber(prev => prev + 1);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      defaultValue="dashboard"
      className="w-full"
    >
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="dashboard">
          {editingBill ? 'Edit Bill' : 'Dashboard'}
        </TabsTrigger>
        <TabsTrigger value="history">Bill History</TabsTrigger>
      </TabsList>
      <TabsContent value="dashboard">
        <div className="grid grid-cols-1 mt-6">
          <DailyBillForm
            onSubmitBill={handleSubmitBill}
            nextBillNumber={nextBillNumber}
            editingBill={editingBill}
            onDoneEditing={handleDoneEditing}
          />
        </div>
      </TabsContent>
      <TabsContent value="history">
        <Card className="mt-6">
          <CardContent className="pt-6">
            <BillHistoryTable
              bills={bills}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
