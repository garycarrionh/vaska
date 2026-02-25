import { useLocalStorage } from './useLocalStorage';
import type { Invoice, InvoiceItem } from '@/types';

export function useInvoices() {
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('vaska-invoices', []);

  const generateInvoiceNumber = (): string => {
    const date = new Date();
    const prefix = 'VSK';
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const count = (invoices.length + 1).toString().padStart(4, '0');
    return `${prefix}-${year}${month}-${count}`;
  };

  const createInvoice = (
    customerName: string,
    customerPhone: string,
    items: InvoiceItem[],
    subtotal: number,
    discount: number,
    total: number,
    couponCode?: string,
    notes?: string
  ): Invoice => {
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      invoiceNumber: generateInvoiceNumber(),
      customerName,
      customerPhone,
      items,
      subtotal,
      discount,
      total,
      couponCode,
      createdAt: new Date().toISOString(),
      notes,
    };
    setInvoices([newInvoice, ...invoices]);
    return newInvoice;
  };

  const deleteInvoice = (id: string) => {
    setInvoices(invoices.filter(inv => inv.id !== id));
  };

  const getInvoiceById = (id: string): Invoice | undefined => {
    return invoices.find(inv => inv.id === id);
  };

  const getTotalSales = (): number => {
    return invoices.reduce((total, inv) => total + inv.total, 0);
  };

  const getTodaySales = (): number => {
    const today = new Date().toDateString();
    return invoices
      .filter(inv => new Date(inv.createdAt).toDateString() === today)
      .reduce((total, inv) => total + inv.total, 0);
  };

  const getSalesByDateRange = (startDate: Date, endDate: Date): number => {
    return invoices
      .filter(inv => {
        const invDate = new Date(inv.createdAt);
        return invDate >= startDate && invDate <= endDate;
      })
      .reduce((total, inv) => total + inv.total, 0);
  };

  return {
    invoices,
    createInvoice,
    deleteInvoice,
    getInvoiceById,
    getTotalSales,
    getTodaySales,
    getSalesByDateRange,
  };
}
