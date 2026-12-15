import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import * as docx from 'docx';


export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const { projectId } = await req.json();

    const projectRes = await pool.query(
      `SELECT p.*, u.institution, u.registration_number, u.email 
       FROM projects p JOIN users u ON p.user_id = u.id 
       WHERE p.id = $1`, 
      [projectId]
    );
    if (projectRes.rows.length === 0) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    const project = projectRes.rows[0];

    const sectionsRes = await pool.query('SELECT * FROM sections WHERE project_id = $1 ORDER BY id ASC', [projectId]);
    const sections = sectionsRes.rows;

    const doc = new docx.Document({
      sections: [{
        properties: {},
        children: [
                          // --- COVER PAGE ---
          new docx.Paragraph({
            text: (project.institution || 'INSTITUTION NAME').toUpperCase(),
            heading: docx.HeadingLevel.TITLE,
            alignment: docx.AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          new docx.Paragraph({
            text: `FACULTY OF ${(project.department || 'SCIENCE').toUpperCase()}`,
            heading: docx.HeadingLevel.HEADING_1,
            alignment: docx.AlignmentType.CENTER,
            spacing: { after: 800 },
          }),
          new docx.Paragraph({
            text: `TOPIC: ${(project.question_text || 'TOPIC').toUpperCase()}`,
            heading: docx.HeadingLevel.HEADING_1,
            alignment: docx.AlignmentType.CENTER,
            spacing: { after: 800 },
          }),
          new docx.Paragraph({
            text: "BY",
            alignment: docx.AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new docx.Paragraph({
            text: `NAME: ${(project.student_name || 'STUDENT').toUpperCase()}`,
            alignment: docx.AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          ...(project.group_name ? [
            new docx.Paragraph({
              text: `GROUP: ${project.group_name.toUpperCase()}`,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 100 },
            })
          ] : []),
          new docx.Paragraph({
            text: `REG NO: ${project.registration_number || 'N/A'}`,
            alignment: docx.AlignmentType.CENTER,
            spacing: { after: 800 },
          }),
          // ... (keep the rest of the cover page)

          // --- PAGE BREAK ---
          new docx.Paragraph({ text: "", pageBreakBefore: true }),

          // --- BODY CONTENT ---
          ...sections.flatMap((section) => {
            const paragraphs = [];
            
            paragraphs.push(
              new docx.Paragraph({
                text: section.section_key.replace('_', ' ').toUpperCase(),
                heading: docx.HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
              })
            );

            if (section.student_content) {
              const lines = section.student_content.split('\n');
              lines.forEach((line: string) => {
                paragraphs.push(
                  new docx.Paragraph({
                    children: [
                      new docx.TextRun({
                        text: line,
                        font: "Times New Roman",
                        size: 24, // 12pt
                      }),
                    ],
                    spacing: { after: 200, line: 360 }, // 1.5 line spacing
                  })
                );
              });
            }
            return paragraphs;
          }),
        ],
      }],
    });

    const buffer = await docx.Packer.toBuffer(doc);
const filename = `${project.course_name.replace(/\s+/g, '_')}_${project.registration_number}.docx`;

// Convert Node.js Buffer to Uint8Array to satisfy TypeScript's BodyInit type
const uint8Array = new Uint8Array(buffer);

return new Response(uint8Array, {
  status: 200,
  headers: {
    'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'Content-Disposition': `attachment; filename="${filename}"`,
  },
});

  } catch (error: any) {
    console.error("DOCX Generation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}