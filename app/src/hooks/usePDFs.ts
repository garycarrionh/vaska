import { useLocalStorage } from './useLocalStorage';

export interface PDFDocument {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
  category: string;
}

export function usePDFs() {
  const [pdfs, setPdfs] = useLocalStorage<PDFDocument[]>('vaska-pdfs', []);

  const addPDF = (name: string, url: string, category: string = 'general') => {
    const newPDF: PDFDocument = {
      id: Date.now().toString(),
      name,
      url,
      uploadedAt: new Date().toISOString(),
      category,
    };
    setPdfs([...pdfs, newPDF]);
    return newPDF;
  };

  const deletePDF = (id: string) => {
    setPdfs(pdfs.filter(pdf => pdf.id !== id));
  };

  const getPDFsByCategory = (category: string) => {
    return pdfs.filter(pdf => pdf.category === category);
  };

  const updatePDFCategory = (id: string, category: string) => {
    setPdfs(pdfs.map(pdf => 
      pdf.id === id ? { ...pdf, category } : pdf
    ));
  };

  return {
    pdfs,
    addPDF,
    deletePDF,
    getPDFsByCategory,
    updatePDFCategory,
  };
}
