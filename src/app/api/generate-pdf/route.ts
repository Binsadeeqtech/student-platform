import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const { projectId } = await req.json();

    const projectRes = await pool.query(
      `SELECT p.*, u.institution, u.registration_number FROM projects p JOIN users u ON p.user_id = u.id WHERE p.id = $1`,
      [projectId]
    );
    const project = projectRes.rows[0];
    const sectionsRes = await pool.query('SELECT * FROM sections WHERE project_id = $1 ORDER BY id ASC', [projectId]);
    const sections = sectionsRes.rows;

    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    const pageWidth = 595;
    const pageHeight = 842;
    const margin = 72;
    const maxWidth = pageWidth - margin * 2;

    const wrapText = (text: string, maxWidth: number, usedFont: any, fontSize: number) => {
      const words = text.replace(/[^\x20-\x7E]/g, '').split(/\s+/);
      const lines: string[] = [];
      let currentLine = '';
      words.forEach((word) => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const width = usedFont.widthOfTextAtSize(testLine, fontSize);
        if (width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      });
      if (currentLine) lines.push(currentLine);
      return lines;
    };

    // COVER PAGE
    const coverPage = pdfDoc.addPage([pageWidth, pageHeight]);
    const drawCenter = (text: string, y: number, size: number, usedFont: any) => {
      const t = text.replace(/[^\x20-\x7E]/g, '');
      const w = usedFont.widthOfTextAtSize(t, size);
      coverPage.drawText(t, { x: (pageWidth - w) / 2, y, size, font: usedFont, color: rgb(0, 0, 0) });
    };

    drawCenter((project.institution || '').toUpperCase(), pageHeight - 100, 16, boldFont);
    drawCenter((project.faculty || '').toUpperCase(), pageHeight - 140, 14, font);
    drawCenter(`DEPARTMENT OF ${(project.department || '').toUpperCase()}`, pageHeight - 170, 14, font);
    drawCenter(`TOPIC: ${(project.question_text || '').toUpperCase()}`, pageHeight - 260, 14, boldFont);
    drawCenter('BY', pageHeight - 330, 14, font);
    drawCenter(`NAME: ${(project.student_name || '').toUpperCase()}`, pageHeight - 360, 14, font);
    if (project.group_name) drawCenter(`GROUP: ${project.group_name.toUpperCase()}`, pageHeight - 385, 14, font);
    drawCenter(`REG NO: ${project.registration_number || 'N/A'}`, pageHeight - 410, 14, font);
    drawCenter(`COURSE: ${(project.course_name || '').toUpperCase()}`, pageHeight - 460, 14, font);
    drawCenter(`LEVEL: ${project.level || ''}`, pageHeight - 485, 14, font);
    drawCenter(new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }).toUpperCase(), pageHeight - 560, 14, font);

    // BODY
    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;
    const lineHeight = 21;

    const addText = (text: string, isHeading = false, isChapter = false) => {
      const usedFont = isHeading || isChapter ? boldFont : font;
      const size = isChapter ? 14 : isHeading ? 12 : 12;
      const lines = wrapText(text, maxWidth, usedFont, size);
      lines.forEach((line) => {
        if (y < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }
        const width = usedFont.widthOfTextAtSize(line, size);
        const x = isChapter ? (pageWidth - width) / 2 : margin;
        page.drawText(line, { x, y, size, font: usedFont, color: rgb(0, 0, 0) });
        y -= lineHeight;
      });
      y -= 10;
    };

    const formatTitle = (key: string) => {
      if (key === 'assignment_body') return '';
      const match = key.match(/^chapter_(\d)_(\d)_(.+)$/);
      if (match) {
        return `${match[1]}.${match[2]} ${match[3].replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}`;
      }
      return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    };

    let currentChapter = '';
    const chapterHeadingMap: Record<string, string> = {
      '1': 'CHAPTER ONE: INTRODUCTION',
      '2': 'CHAPTER TWO: LITERATURE REVIEW',
      '3': 'CHAPTER THREE: RESEARCH METHODOLOGY',
      '4': 'CHAPTER FOUR: DATA PRESENTATION AND ANALYSIS',
      '5': 'CHAPTER FIVE: SUMMARY, CONCLUSION AND RECOMMENDATIONS',
    };

    sections.forEach((section) => {
      const chapMatch = section.section_key.match(/^chapter_(\d)_/);
      if (chapMatch) {
        const chapNum = chapMatch[1];
        if (currentChapter !== chapNum) {
          currentChapter = chapNum;
          addText(chapterHeadingMap[chapNum] || `CHAPTER ${chapNum}`, false, true);
        }
      }

      const title = formatTitle(section.section_key);
      if (title) addText(title.toUpperCase(), true);

      if (section.student_content) {
        const paras = section.student_content.split(/\n+/).filter((p: string) => p.trim() !== '');
        paras.forEach((p: string) => addText(p.trim(), false));
      }
    });

    const pdfBytes = await pdfDoc.save();
    const filename = `${project.course_name.replace(/\s+/g, '_')}_${project.registration_number}.pdf`;

    return new Response(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error('PDF Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}