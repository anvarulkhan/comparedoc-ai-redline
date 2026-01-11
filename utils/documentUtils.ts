import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export const extractTextFromFile = async (file: File): Promise<string> => {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'docx') {
    return extractDocxText(file);
  } else if (['txt', 'md', 'json', 'js', 'ts', 'html', 'css'].includes(extension || '')) {
    return extractPlainText(file);
  } else {
    throw new Error(`Unsupported file type: .${extension}. Please upload .docx or .txt files.`);
  }
};

const extractPlainText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
};

const extractDocxText = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  try {
    // @ts-ignore - mammoth types are sometimes tricky with esm.sh imports
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error("Mammoth extraction error:", error);
    throw new Error("Failed to parse DOCX file.");
  }
};

export const exportToPDF = async (elementId: string, fileName: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    // Use html2canvas to capture the element as an image
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Calculate dimensions
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    const imgY = 10; // Margin top

    // Adjust height based on ratio, if long content, simple scaling for single page (MVP)
    // For robust multi-page redlines, we'd need more complex logic, but this covers visual export
    const finalHeight = imgHeight * ratio > pdfHeight - 20 ? pdfHeight - 20 : imgHeight * ratio;

    pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth - 20, (imgHeight * (pdfWidth - 20) / imgWidth));
    pdf.save(`${fileName}.pdf`);
  } catch (error) {
    console.error("PDF Export failed", error);
    alert("Failed to export PDF.");
  }
};

export const exportToDOCX = (htmlContent: string, fileName: string) => {
  // A robust client-side DOCX generator is heavy. 
  // We use the "HTML as Word" hack which works surprisingly well for preserving colors/styles.
  // We wrap the redline HTML in a standard Word-compatible HTML shell.
  
  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Export</title>
      <style>
        body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; }
        .diff-del { background-color: #fecaca; text-decoration: line-through; color: #991b1b; }
        .diff-ins { background-color: #bbf7d0; text-decoration: none; color: #166534; }
      </style>
    </head>
    <body>
  `;
  
  const footer = "</body></html>";
  const sourceHTML = header + htmlContent + footer;
  
  const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
  
  const fileDownload = document.createElement("a");
  document.body.appendChild(fileDownload);
  fileDownload.href = source;
  fileDownload.download = `${fileName}.doc`; // .doc opens in Word with HTML content correctly
  fileDownload.click();
  document.body.removeChild(fileDownload);
};
