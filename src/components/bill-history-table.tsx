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

  const generateConsolidatedPdf = (
    billsToPrint: Bill[],
    filename: string
  ) => {
    if (billsToPrint.length === 0) return;

    const doc = new jsPDF();
    const head = [
      ['Date', 'Bill no.', 'Item Name', 'Quantity', 'Rate', 'Amount'],
    ];
    const body: any[][] = [];
    let grandTotal = 0;

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Sadguru Fish Supplier', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Uttamnagar, Achanak Chowk, Shriram Complex', 105, 28, { align: 'center' });
    doc.text('Shop No.5, NDA Road, Pune-511023', 105, 34, { align: 'center' });
    doc.setLineWidth(0.5);
    doc.line(20, 40, 190, 40);

    // Prepare table body
    billsToPrint.forEach(bill => {
      grandTotal += bill.grandTotal;
      const items = [
        { name: 'basa', data: bill.items.basa },
        { name: 'prawns big', data: bill.items.prawnsBig },
        { name: 'prawns small', data: bill.items.prawnsSmall },
      ];

      let isFirstItem = true;
      items.forEach(item => {
        if (item.data.quantity > 0) {
          const row = [
            isFirstItem ? format(new Date(bill.date), 'dd/MM/yyyy') : '',
            isFirstItem ? bill.billNumber.replace('AB-00','').replace('AB-0','').replace('AB-','') : '',
            item.name,
            `${item.data.quantity.toFixed(2)} Kg`,
            item.data.pricePerKg.toFixed(2),
            item.data.total.toFixed(2),
          ];
          body.push(row);
          isFirstItem = false;
        }
      });
    });

    doc.autoTable({
      head: head,
      body: body,
      startY: 45,
      theme: 'grid',
      headStyles: {
        fillColor: [221, 221, 221],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
      },
      styles: {
        cellPadding: 2,
        fontSize: 10,
        valign: 'middle',
        halign: 'center',
      },
      columnStyles: {
        2: { halign: 'left' },
        3: { halign: 'right' },
        4: { halign: 'right' },
        5: { halign: 'right' },
      },
      didParseCell: function (data) {
        if (data.row.index > 0) {
          const prevRow = body[data.row.index -1];
          // Merge date and bill no if they are the same as previous row
          if (data.cell.raw === '' && (data.column.index === 0 || data.column.index === 1)) {
              data.cell.text = ''; // Keep it empty for rowspan effect
          }
        }
      },
    });

    // Grand Total
    const finalY = (doc as any).lastAutoTable.finalY;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Grand Total:', 140, finalY + 15);
    doc.text(`₹${grandTotal.toFixed(2)}`, 190, finalY + 15, { align: 'right' });


    doc.save(filename);
  };

  const handlePrintAll = () => {
    generateConsolidatedPdf(bills.slice().reverse(), 'monthly-bill.pdf');
  };

  const handlePrintSeries = () => {
    const filteredBills = bills.filter(bill =>
      bill.hotelPhoneNumber.toLowerCase().includes(series.toLowerCase())
    );
    generateConsolidatedPdf(filteredBills.slice().reverse(), `monthly-bill-${series}.pdf`);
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
            placeholder="Filter by Phone Number"
            value={series}
            onChange={e => setSeries(e.target.value)}
            className="max-w-xs"
          />
          <Button onClick={handlePrintSeries} disabled={!series}>
            <Download className="mr-2 h-4 w-4" />
            Print Filtered
          </Button>
        </div>
        <Button onClick={handlePrintAll}>
          <Download className="mr-2 h-4 w-4" />
          Print Monthly Bill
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
                  {/* Print single bill functionality can be added back if needed */}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
