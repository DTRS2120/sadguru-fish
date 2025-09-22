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
import {
  Download,
  Calendar as CalendarIcon,
  Trash2,
  Pencil,
} from 'lucide-react';
import { DateRange } from 'react-day-picker';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface BillHistoryTableProps {
  bills: Bill[];
  onEdit: (bill: Bill) => void;
  onDelete: (billId: number) => void;
}

export default function BillHistoryTable({
  bills,
  onEdit,
  onDelete,
}: BillHistoryTableProps) {
  const [date, setDate] = useState<DateRange | undefined>();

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
    doc.text('Uttamnagar, Achanak Chowk, Shriram Complex', 105, 28, {
      align: 'center',
    });
    doc.text('Shop No.5, NDA Road, Pune-511023', 105, 34, { align: 'center' });
    doc.setLineWidth(0.5);
    doc.line(20, 40, 190, 40);

    // Prepare table body
    billsToPrint
      .slice()
      .reverse()
      .forEach(bill => {
        grandTotal += bill.grandTotal;

        let isFirstItem = true;
        bill.items.forEach(item => {
          if (item.quantity > 0) {
            const row = [
              isFirstItem ? format(new Date(bill.date), 'dd/MM/yyyy') : '',
              isFirstItem ? bill.billNumber : '',
              item.name,
              `${item.quantity.toFixed(2)} Kg`,
              item.pricePerKg.toFixed(2),
              item.total.toFixed(2),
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
    });

    // Grand Total
    const finalY = (doc as any).lastAutoTable.finalY;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Grand Total:', 140, finalY + 15);
    doc.text(`₹${grandTotal.toFixed(2)}`, 190, finalY + 15, {
      align: 'right',
    });

    // Use a blob to trigger download, which is more reliable on mobile
    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  const handlePrintAll = () => {
    generateConsolidatedPdf(bills, 'monthly-bill.pdf');
  };

  const handlePrintByDate = () => {
    if (!date?.from || !date?.to) {
      alert('Please select a start and end date.');
      return;
    }

    const filteredBills = bills.filter(bill => {
      const billDate = new Date(bill.date);
      // Set hours to 0 to compare dates only
      billDate.setHours(0, 0, 0, 0);
      const fromDate = new Date(date.from!);
      fromDate.setHours(0, 0, 0, 0);
      const toDate = new Date(date.to!);
      toDate.setHours(0, 0, 0, 0);

      return billDate >= fromDate && billDate <= toDate;
    });

    const from = format(date.from, 'yyyy-MM-dd');
    const to = format(date.to, 'yyyy-MM-dd');

    generateConsolidatedPdf(filteredBills, `bills-${from}-to-${to}.pdf`);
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
      <div className="flex flex-col md:flex-row justify-end gap-4 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={'outline'}
                className={cn(
                  'w-full md:w-[300px] justify-start text-left font-normal',
                  !date && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, 'LLL dd, y')} -{' '}
                      {format(date.to, 'LLL dd, y')}
                    </>
                  ) : (
                    format(date.from, 'LLL dd, y')
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          <Button
            onClick={handlePrintByDate}
            disabled={!date?.from || !date?.to}
            className="w-full sm:w-auto"
          >
            <Download className="mr-2 h-4 w-4" />
            Print by Date
          </Button>
        </div>

        <Button onClick={handlePrintAll} className="w-full md:w-auto">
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
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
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
                      <TableHead className="text-right">
                        Quantity (kg)
                      </TableHead>
                      <TableHead className="text-right">Price/kg (₹)</TableHead>
                      <TableHead className="text-right">Total (₹)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bill.items.map(
                      (item, index) =>
                        item.quantity > 0 && (
                          <TableRow key={index}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell className="text-right">
                              {item.quantity}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.pricePerKg.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.total.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        )
                    )}
                  </TableBody>
                </Table>
                <div className="flex justify-end gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(bill)}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete the bill {bill.billNumber}.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(bill.id)}>
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
