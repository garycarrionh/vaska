import jsPDF from 'jspdf';
import type { Invoice } from '@/types';

// Logo base64 (placeholder - se puede reemplazar con el logo real en base64)
const LOGO_BASE64 = '/vaska-logo.png';

export function generateInvoicePDF(invoice: Invoice): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  
  // Logo
  try {
    doc.addImage(LOGO_BASE64, 'PNG', pageWidth / 2 - 15, 10, 30, 30);
  } catch {
    // Si no se puede cargar el logo, mostrar texto
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('VASKA BAKING', pageWidth / 2, 30, { align: 'center' });
  }
  
  // Header
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Tartas de Queso Gourmet', pageWidth / 2, 45, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text('Manigordo, Centro Comercial Cardenas', pageWidth / 2, 52, { align: 'center' });
  doc.text('@vaskabaking', pageWidth / 2, 57, { align: 'center' });
  
  // Line
  doc.setDrawColor(0);
  doc.setLineWidth(0.5);
  doc.line(margin, 62, pageWidth - margin, 62);
  
  // Invoice Info
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURA', margin, 75);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Número: ${invoice.invoiceNumber}`, margin, 83);
  doc.text(`Fecha: ${new Date(invoice.createdAt).toLocaleDateString('es-ES')}`, margin, 89);
  doc.text(`Hora: ${new Date(invoice.createdAt).toLocaleTimeString('es-ES')}`, margin, 95);
  
  // Customer Info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE', margin, 110);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Nombre: ${invoice.customerName}`, margin, 118);
  if (invoice.customerPhone) {
    doc.text(`Teléfono: ${invoice.customerPhone}`, margin, 124);
  }
  
  // Items Table Header
  let yPos = 140;
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, yPos - 5, pageWidth - margin * 2, 10, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Producto', margin + 5, yPos);
  doc.text('Tamaño', margin + 70, yPos);
  doc.text('Cant.', margin + 110, yPos);
  doc.text('Precio', margin + 130, yPos);
  doc.text('Total', margin + 160, yPos);
  
  // Items
  yPos += 12;
  doc.setFont('helvetica', 'normal');
  
  invoice.items.forEach((item) => {
    doc.text(item.productName, margin + 5, yPos);
    doc.text(item.size, margin + 70, yPos);
    doc.text(item.quantity.toString(), margin + 115, yPos);
    doc.text(`$${item.price.toFixed(2)}`, margin + 130, yPos);
    doc.text(`$${item.total.toFixed(2)}`, margin + 160, yPos);
    yPos += 8;
  });
  
  // Totals
  yPos += 10;
  doc.line(margin, yPos - 5, pageWidth - margin, yPos - 5);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Subtotal:', margin + 110, yPos);
  doc.text(`$${invoice.subtotal.toFixed(2)}`, margin + 160, yPos);
  
  if (invoice.discount > 0) {
    yPos += 8;
    doc.text('Descuento:', margin + 110, yPos);
    doc.text(`-$${invoice.discount.toFixed(2)}`, margin + 160, yPos);
  }
  
  yPos += 12;
  doc.setFontSize(14);
  doc.text('TOTAL:', margin + 110, yPos);
  doc.text(`$${invoice.total.toFixed(2)}`, margin + 160, yPos);
  
  // Footer
  yPos = doc.internal.pageSize.getHeight() - 40;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('¡Gracias por tu compra!', pageWidth / 2, yPos, { align: 'center' });
  doc.text('Con tu compra acumulas sellos en tu Loyalty Card', pageWidth / 2, yPos + 6, { align: 'center' });
  doc.text('Gift: por la compra de 9 tartas recibe una tarta vasca tradicional de 4" gratis.', pageWidth / 2, yPos + 12, { align: 'center' });
  
  return doc;
}

export function downloadInvoicePDF(invoice: Invoice) {
  const doc = generateInvoicePDF(invoice);
  doc.save(`factura-${invoice.invoiceNumber}.pdf`);
}

export function generateSalesReportPDF(
  title: string,
  period: string,
  sales: number,
  invoices: { invoiceNumber: string; customerName: string; total: number; date: string }[]
): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  
  // Header
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('VASKA BAKING', pageWidth / 2, 30, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Tartas de Queso Gourmet', pageWidth / 2, 38, { align: 'center' });
  
  doc.setDrawColor(0);
  doc.setLineWidth(0.5);
  doc.line(margin, 45, pageWidth - margin, 45);
  
  // Report Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title.toUpperCase(), pageWidth / 2, 60, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(period, pageWidth / 2, 68, { align: 'center' });
  
  // Total Sales
  doc.setFontSize(14);
  doc.text('VENTAS TOTALES:', margin, 85);
  doc.setFontSize(18);
  doc.text(`$${sales.toFixed(2)}`, margin + 60, 85);
  
  // Table Header
  let yPos = 100;
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, yPos - 5, pageWidth - margin * 2, 10, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Factura', margin + 5, yPos);
  doc.text('Cliente', margin + 45, yPos);
  doc.text('Fecha', margin + 100, yPos);
  doc.text('Total', margin + 150, yPos);
  
  // Invoices
  yPos += 12;
  doc.setFont('helvetica', 'normal');
  
  invoices.forEach((inv) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 30;
    }
    doc.text(inv.invoiceNumber, margin + 5, yPos);
    doc.text(inv.customerName, margin + 45, yPos);
    doc.text(inv.date, margin + 100, yPos);
    doc.text(`$${inv.total.toFixed(2)}`, margin + 150, yPos);
    yPos += 8;
  });
  
  return doc;
}
