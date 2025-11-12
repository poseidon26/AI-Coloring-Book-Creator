// This assumes jsPDF is loaded from a CDN and available on the window object.
declare const jspdf: any;

export const generatePdf = (
  childName: string,
  theme: string,
  images: string[],
  t: (key: string) => string
): void => {
  const { jsPDF } = jspdf;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // --- Cover Page ---
  doc.setFontSize(40);
  doc.setFont('helvetica', 'bold');
  const title = `${childName}'s`;
  const titleWidth = doc.getStringUnitWidth(title) * doc.getFontSize() / doc.internal.scaleFactor;
  doc.text(title, (doc.internal.pageSize.getWidth() - titleWidth) / 2, 80);

  doc.setFontSize(32);
  const subtitle = t('coloringBookForPdf');
  const subtitleWidth = doc.getStringUnitWidth(subtitle) * doc.getFontSize() / doc.internal.scaleFactor;
  doc.text(subtitle, (doc.internal.pageSize.getWidth() - subtitleWidth) / 2, 100);

  // Add a decorative element
  const coverImageBase64 = images[0];
  if(coverImageBase64) {
    doc.addImage(
      `data:image/png;base64,${coverImageBase64}`,
      'PNG',
      (doc.internal.pageSize.getWidth() - 80) / 2,
      120,
      80,
      80
    );
  }

  doc.setFontSize(20);
  doc.setFont('helvetica', 'normal');
  const themeText = `${t('themeForPdf')}: ${theme}`;
  const themeWidth = doc.getStringUnitWidth(themeText) * doc.getFontSize() / doc.internal.scaleFactor;
  doc.text(themeText, (doc.internal.pageSize.getWidth() - themeWidth) / 2, 220);

  // --- Coloring Pages ---
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const imgWidth = pageWidth - margin * 2;
  const imgHeight = pageHeight - margin * 2;

  images.forEach((imgBase64, index) => {
    doc.addPage();
    doc.addImage(
      `data:image/png;base64,${imgBase64}`,
      'PNG',
      margin,
      margin,
      imgWidth,
      imgWidth // Keep it square
    );
    // Page number
    doc.setFontSize(12);
    doc.text(String(index + 1), pageWidth / 2, pageHeight - 8);
  });
  
  // Sanitize filename
  const safeFilename = `${childName}_${theme}`.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`${safeFilename}_coloring_book.pdf`);
};
