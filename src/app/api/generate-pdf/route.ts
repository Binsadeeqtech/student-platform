import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

function cleanMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .trim();
}

function isHeadingLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (/^(CHAPTER\s+[A-Z]+|CHAPTER\s+\d+)/i.test(trimmed)) return true;
  if (/^\d+(\.\d+)*\s+[A-Z]/.test(trimmed)) return true;
  if (/^(INTRODUCTION|LITERATURE REVIEW|RESEARCH METHODOLOGY|DATA PRESENTATION AND ANALYSIS|SUMMARY, CONCLUSION AND RECOMMENDATIONS|REFERENCES|APPENDIX|CONCLUSION|RECOMMENDATIONS|ABSTRACT)$/i.test(trimmed)) return true;
  if (/^#{1,6}\s+/.test(line.trim())) return true;
  return false;
}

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

    drawCenter((project.question_text || 'TOPIC').toUpperCase(), pageHeight - 120, 16, boldFont);
    drawCenter((project.student_name || 'STUDENT NAME').toUpperCase(), pageHeight - 220, 14, font);
    if (project.group_name) {
      drawCenter(`GROUP: ${project.group_name.toUpperCase()}`, pageHeight - 250, 14, font);
    }
    drawCenter(`REG NO: ${project.registration_number || 'N/A'}`, pageHeight - 280, 14, font);
    drawCenter(`DEPARTMENT: ${(project.department || 'DEPARTMENT').toUpperCase()}`, pageHeight - 320, 14, font);
    drawCenter((project.faculty || 'FACULTY / COLLEGE / SCHOOL').toUpperCase(), pageHeight - 350, 14, font);
    drawCenter((project.institution || 'INSTITUTION').toUpperCase(), pageHeight - 390, 14, boldFont);
    drawCenter(new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }).toUpperCase(), pageHeight - 480, 14, font);

    // BODY
    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;
    const lineHeight = 21;

    const addText = (text: string, isHeading = false, isChapter = false) => {
      const usedFont = isHeading || isChapter ? boldFont : font;
      const size = isChapter ? 14 : 12;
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
        paras.forEach((p: string) => {
          const cleaned = cleanMarkdown(p).trim();
          if (!cleaned) return;
          addText(cleaned, isHeadingLine(p));
        });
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