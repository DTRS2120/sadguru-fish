'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import {
  Table,
  TableBody,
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
import { Button } from './ui/button';
import { Printer, Download } from 'lucide-react';
import { Input } from './ui/input';

interface BillHistoryTableProps {
  bills: Bill[];
}

export default function BillHistoryTable({ bills }: BillHistoryTableProps) {
  const [series, setSeries] = useState('');

  const generatePdfForBills = (billsToPrint: Bill[], filename: string) => {
    if (billsToPrint.length === 0) return;

    const doc = new jsPDF();
    
    billsToPrint.forEach((bill, index) => {
      if (index > 0) {
        doc.addPage();
      }

      const head = [['Item', 'Quantity (kg)', 'Price/kg (₹)', 'Total (₹)']],
        body = [];

      // Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('AquaBill', 105, 20, { align: 'center' });
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Invoice', 105, 28, { align: 'center' });
      
      doc.line(20, 35, 190, 35);

      // Bill Details
      doc.setFontSize(10);
      doc.text(`Bill No: ${bill.billNumber}`, 20, 45);
      doc.text(`Date: ${format(new Date(bill.date), 'PP')}`, 190, 45, { align: 'right' });
      doc.text(`Phone: ${bill.hotelPhoneNumber}`, 20, 52);

      doc.line(20, 60, 190, 60);

      // Table
      if (bill.items.basa.quantity > 0) {
        body.push([
          'Basa',
          bill.items.basa.quantity.toFixed(2),
          bill.items.basa.pricePerKg.toFixed(2),
          bill.items.basa.total.toFixed(2),
        ]);
      }
      if (bill.items.prawnsSmall.quantity > 0) {
        body.push([
          'Prawns (Small)',
          bill.items.prawnsSmall.quantity.toFixed(2),
          bill.items.prawnsSmall.pricePerKg.toFixed(2),
          bill.items.prawnsSmall.total.toFixed(2),
        ]);
      }
      if (bill.items.prawnsBig.quantity > 0) {
        body.push([
          'Prawns (Big)',
          bill.items.prawnsBig.quantity.toFixed(2),
          bill.items.prawnsBig.pricePerKg.toFixed(2),
          bill.items.prawnsBig.total.toFixed(2),
        ]);
      }

      doc.autoTable({
        head: head,
        body: body,
        startY: 65,
        theme: 'grid',
        headStyles: { fillColor: [22, 163, 74] },
      });

      // Grand Total
      const finalY = (doc as any).lastAutoTable.finalY;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Grand Total:', 140, finalY + 10);
      doc.text(`₹${bill.grandTotal.toFixed(2)}`, 190, finalY + 10, { align: 'right' });

      // Footer
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.text('Thank you for your business!', 105, 280, { align: 'center' });
    });

    doc.save(filename);
  };

  const handlePrintSingle = (bill: Bill) => {
    generatePdfForBills([bill], `bill-${bill.billNumber}.pdf`);
  };

  const handlePrintAll = () => {
    generatePdfForBills(bills.slice().reverse(), 'all-bills.pdf');
  };

  const handlePrintSeries = () => {
    const filteredBills = bills.filter(bill =>
      bill.billNumber.toLowerCase().startsWith(series.toLowerCase())
    );
    generatePdfForBills(filteredBills.slice().reverse(), `bills-series-${series}.pdf`);
  };

  if (bills.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-16">
        <h3 className="text-lg font-semibold">No bills generated yet.</h3>
        <p>Create a new bill on the Dashboard tab to see it here.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-grow flex items-center gap-2">
          <Input
            placeholder="Enter bill series (e.g., AB-00)"
            value={series}
            onChange={e => setSeries(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={handlePrintSeries} disabled={!series}>
            <Download className="mr-2 h-4 w-4" />
            Print Series
          </Button>
        </div>
        <Button onClick={handlePrintAll}>
          <Download className="mr-2 h-4 w-4" />
          Print All Bills
        </Button>
      </div>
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
                <div className="flex justify-end mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePrintSingle(bill)}
                  >
                    <Printer className="mr-2 h-4 w-4" />
                    Print Bill
                  </Button>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
