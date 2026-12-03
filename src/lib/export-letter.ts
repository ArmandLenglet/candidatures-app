import { PDFDocument, StandardFonts } from 'pdf-lib';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export async function letterToDocx(text: string): Promise<Buffer> {
  const doc = new Document({
    sections: [{ children: text.split(/\n/).map(l => new Paragraph({ children: [new TextRun({ text: l, font: 'Calibri', size: 22 })], spacing: { after: 120 } })) }],
  });
  return Packer.toBuffer(doc);
}

/** pdf-lib (police standard) ne gere que WinAnsi: on remplace les caracteres non supportes. */
const winAnsi = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/[^\x09\x0A\x20-\x7E\u00A0-\u00FF]/g, '?');

export async function letterToPdf(text: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const size = 11, margin = 56, lh = 15;
  let page = pdf.addPage(); let { width, height } = page.getSize(); let y = height - margin;
  const maxW = width - margin * 2;
  for (const para of winAnsi(text).split('\n')) {
    let line = '';
    const flush = () => {
      if (y < margin) { page = pdf.addPage(); y = page.getSize().height - margin; }
      page.drawText(line, { x: margin, y, size, font }); y -= lh; line = '';
    };
    for (const w of para.split(' ')) {
      const t = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(t, size) > maxW && line) { flush(); line = w; } else line = t;
    }
    flush();
  }
  return pdf.save();
}
