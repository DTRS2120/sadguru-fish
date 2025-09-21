export interface BillItem {
  quantity: number;
  pricePerKg: number;
  total: number;
}

export interface Bill {
  id: number;
  billNumber: string;
  date: string;
  hotelPhoneNumber: string;
  items: {
    basa: BillItem;
    prawnsSmall: BillItem;
    prawnsBig: BillItem;
  };
  grandTotal: number;
}

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}
