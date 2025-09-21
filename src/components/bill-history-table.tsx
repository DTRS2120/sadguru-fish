'use client';

import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Bill } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface BillHistoryTableProps {
  bills: Bill[];
}

export default function BillHistoryTable({ bills }: BillHistoryTableProps) {
  if (bills.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-16">
        <h3 className="text-lg font-semibold">No bills generated yet.</h3>
        <p>Create a new bill on the Dashboard tab to see it here.</p>
      </div>
    );
  }

  return (
    <Accordion type="single" collapsible className="w-full">
      {bills.map(bill => (
        <AccordionItem value={bill.billNumber} key={bill.id}>
          <AccordionTrigger className="hover:no-underline">
            <div className="flex justify-between items-center w-full pr-4">
              <div className="flex items-center gap-4 text-left">
                <Badge variant="outline">{bill.billNumber}</Badge>
                <span className="hidden md:inline text-muted-foreground">{bill.hotelPhoneNumber}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden md:inline text-sm text-muted-foreground">
                  {format(new Date(bill.date), 'PP')}
                </span>
                <span className="font-bold text-base">
                  ₹{bill.grandTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="px-4 pb-4 bg-secondary/30 rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Quantity (kg)</TableHead>
                    <TableHead className="text-right">Price/kg (₹)</TableHead>
                    <TableHead className="text-right">Total (₹)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bill.items.basa.quantity > 0 && (
                    <TableRow>
                      <TableCell>Basa</TableCell>
                      <TableCell className="text-right">
                        {bill.items.basa.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.items.basa.pricePerKg.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.items.basa.total.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  )}
                  {bill.items.prawnsSmall.quantity > 0 && (
                    <TableRow>
                      <TableCell>Prawns (Small)</TableCell>
                      <TableCell className="text-right">
                        {bill.items.prawnsSmall.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.items.prawnsSmall.pricePerKg.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.items.prawnsSmall.total.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  )}
                  {bill.items.prawnsBig.quantity > 0 && (
                    <TableRow>
                      <TableCell>Prawns (Big)</TableCell>
                      <TableCell className="text-right">
                        {bill.items.prawnsBig.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.items.prawnsBig.pricePerKg.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.items.prawnsBig.total.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
