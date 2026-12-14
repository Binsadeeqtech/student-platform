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

    // Create a new PDF
    const pdfDoc = await PDFDocument.create();
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);

    // --- COVER PAGE ---
    const coverPage = pdfDoc.addPage([600, 800]);
    const { width, height } = coverPage.getSize();
    
    // Helper for centered text
    const drawCenteredText = (text: string, y: number, size: number, font: any) => {
      const textWidth = font.widthOfTextAtSize(text, size);
      coverPage.drawText(text, { x: (width - textWidth) / 2, y, size, font, color: rgb(0, 0, 0) });
    };

    drawCenteredText((project.institution || 'INSTITUTION').toUpperCase(), height - 100, 18, timesRomanFont);
    drawCenteredText(`FACULTY OF ${(project.department || 'SCIENCE').toUpperCase()}`, height - 150, 16, timesRomanFont);
    drawCenteredText(`TOPIC: ${(project.question_text || 'TOPIC').toUpperCase()}`, height - 250, 16, timesRomanFont);
    drawCenteredText("BY", height - 350, 14, timesRomanFont);
    drawCenteredText(`NAME: ${(project.student_name || 'STUDENT').toUpperCase()}`, height - 400, 14, timesRomanFont);
    if (project.group_name) {
      drawCenteredText(`GROUP: ${project.group_name.toUpperCase()}`, height - 425, 14, timesRomanFont);
    }
    drawCenteredText(`REG NO: ${project.registration_number || 'N/A'}`, height - 450, 14, timesRomanFont);
    drawCenteredText(`COURSE: ${(project.course_name || 'COURSE').toUpperCase()}`, height - 500, 14, timesRomanFont);
    drawCenteredText(`LEVEL: ${project.level || 'N/A'}`, height - 525, 14, timesRomanFont);
    drawCenteredText(new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }).toUpperCase(), height - 600, 14, timesRomanFont);

    // --- BODY CONTENT ---
    let page = pdfDoc.addPage([600, 800]);
    let y = 750;

    const addText = (text: string, isHeading: boolean = false) => {
      if (y < 50) {
        page = pdfDoc.addPage([600, 800]);
        y = 750;
      }
      
      const size = isHeading ? 14 : 12;
      const font = timesRomanFont; 
      const sanitizedText = text.replace(/[^\x20-\x7E\n]/g, '');
      
      page.drawText(sanitizedText, { x: 50, y, size, font, color: rgb(0, 0, 0) });
      y -= (isHeading ? 30 : 20);
    };

    sections.forEach((section) => {
      addText(section.section_key.replace('_', ' ').toUpperCase(), true);
      
      if (section.student_content) {
        // Split by newlines to keep paragraphs (pdf-lib doesn't auto-wrap well)
        const lines = section.student_content.match(/.{1,80}(\s|$)/g) || [];
        lines.forEach((line: string) => {
          addText(line.trim(), false);
        });
      }
      y -= 20; // Space between sections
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
    console.error("PDF Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}