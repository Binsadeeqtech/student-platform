import { NextResponse } from 'next/server';
import * as docx from 'docx';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export async function POST(req: Request) {
  try {
    const { text, format } = await req.json();
    if (!text) return NextResponse.json({ error: 'No text provided' }, { status: 400 });

    if (format === 'docx') {
      const paragraphs = text.split(/\n+/).filter((p: string) => p.trim() !== '').map((p: string) => (
        new docx.Paragraph({
          children: [
            new docx.TextRun({
              text: p.trim(),
              font: 'Times New Roman',
              size: 24,
            }),
          ],
          alignment: docx.AlignmentType.JUSTIFIED,
          spacing: { after: 200, line: 360 },
          indent: { firstLine: 720 },
        })
      ));

      const doc = new docx.Document({
        sections: [
          {
            properties: {
              page: {
                margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
              },
            },
            children: paragraphs,
          },
        ],
      });

      const buffer = await docx.Packer.toBuffer(doc);
      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': 'attachment; filename="Corrected_Document.docx"',
        },
      });
    }

    if (format === 'pdf') {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      const pageWidth = 595;
      const pageHeight = 842;
      const margin = 72;
      const maxWidth = pageWidth - margin * 2;

      const wrapText = (t: string, size: number) => {
        const words = t.replace(/[^\x20-\x7E]/g, '').split(/\s+/);
        const lines: string[] = [];
        let current = '';
        words.forEach((word) => {
          const test = current ? `${current} ${word}` : word;
          if (font.widthOfTextAtSize(test, size) > maxWidth && current) {
            lines.push(current);
            current = word;
          } else {
            current = test;
          }
        });
        if (current) lines.push(current);
        return lines;
      };

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      text.split(/\n+/).filter((p: string) => p.trim() !== '').forEach((para: string) => {
        const lines = wrapText(para.trim(), 12);
        lines.forEach((line) => {
          if (y < margin) {
            page = pdfDoc.addPage([pageWidth, pageHeight]);
            y = pageHeight - margin;
          }
          page.drawText(line, { x: margin, y, size: 12, font, color: rgb(0, 0, 0) });
          y -= 21;
        });
        y -= 10;
      });

      const pdfBytes = await pdfDoc.save();
      return new Response(new Uint8Array(pdfBytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="Corrected_Document.pdf"',
        },
      });
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
  } catch (error: any) {
    console.error('Download Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}