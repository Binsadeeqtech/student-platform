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
       FROM projects p JOIN users u ON p.user_id = u.id WHERE p.id = $1`,
      [projectId]
    );
    if (projectRes.rows.length === 0) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    const project = projectRes.rows[0];

    const sectionsRes = await pool.query('SELECT * FROM sections WHERE project_id = $1 ORDER BY id ASC', [projectId]);
    const sections = sectionsRes.rows;

    // Format section title nicely
    const formatTitle = (key: string) => {
      // e.g. chapter_1_1_background -> 1.1 Background
      // e.g. assignment_body -> (blank heading for assignment)
      if (key === 'assignment_body') return '';
      const match = key.match(/^chapter_(\d)_(\d)_(.+)$/);
      if (match) {
        const num = `${match[1]}.${match[2]}`;
        const title = match[3].replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        return `${num} ${title}`;
      }
      const chapMatch = key.match(/^chapter_(\d)$/);
      if (chapMatch) {
        return `CHAPTER ${chapMatch[1]}`;
      }
      return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    };

    const bodyChildren: any[] = [];
    let currentChapter = '';

    sections.forEach((section) => {
      // For project sections with chapter_ prefix, insert chapter heading if it changes
      const chapMatch = section.section_key.match(/^chapter_(\d)_/);
      if (chapMatch) {
        const chapNum = chapMatch[1];
        const chapterHeadingMap: Record<string, string> = {
          '1': 'CHAPTER ONE: INTRODUCTION',
          '2': 'CHAPTER TWO: LITERATURE REVIEW',
          '3': 'CHAPTER THREE: RESEARCH METHODOLOGY',
          '4': 'CHAPTER FOUR: DATA PRESENTATION AND ANALYSIS',
          '5': 'CHAPTER FIVE: SUMMARY, CONCLUSION AND RECOMMENDATIONS',
        };
        if (currentChapter !== chapNum) {
          currentChapter = chapNum;
          bodyChildren.push(
            new docx.Paragraph({
              children: [
                new docx.TextRun({
                  text: chapterHeadingMap[chapNum] || `CHAPTER ${chapNum}`,
                  bold: true,
                  font: 'Times New Roman',
                  size: 28, // 14pt
                }),
              ],
              alignment: docx.AlignmentType.CENTER,
              spacing: { before: 400, after: 300 },
            })
          );
        }
      }

      const title = formatTitle(section.section_key);
      if (title) {
        bodyChildren.push(
          new docx.Paragraph({
            children: [
              new docx.TextRun({
                text: title.toUpperCase(),
                bold: true,
                font: 'Times New Roman',
                size: 24, // 12pt
              }),
            ],
            spacing: { before: 300, after: 200 },
          })
        );
      }

      if (section.student_content) {
        const paragraphs = section.student_content.split(/\n+/).filter((p: string) => p.trim() !== '');
        paragraphs.forEach((para: string) => {
          bodyChildren.push(
            new docx.Paragraph({
              children: [
                new docx.TextRun({
                  text: para.trim(),
                  font: 'Times New Roman',
                  size: 24,
                }),
              ],
              alignment: docx.AlignmentType.JUSTIFIED,
              spacing: { after: 200, line: 360 },
              indent: { firstLine: 720 },
            })
          );
        });
      }
    });

    const doc = new docx.Document({
      sections: [
        {
          properties: {
            page: {
              margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
            },
          },
          children: [
            // COVER PAGE
            new docx.Paragraph({
              text: (project.institution || 'INSTITUTION NAME').toUpperCase(),
              heading: docx.HeadingLevel.TITLE,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 400 },
            }),
            new docx.Paragraph({
              text: (project.faculty || '').toUpperCase(),
              heading: docx.HeadingLevel.HEADING_1,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 400 },
            }),
            new docx.Paragraph({
              text: `DEPARTMENT OF ${(project.department || '').toUpperCase()}`,
              heading: docx.HeadingLevel.HEADING_1,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 800 },
            }),
            new docx.Paragraph({
              text: `TOPIC: ${(project.question_text || '').toUpperCase()}`,
              heading: docx.HeadingLevel.HEADING_1,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 800 },
            }),
            new docx.Paragraph({
              text: 'BY',
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new docx.Paragraph({
              text: `NAME: ${(project.student_name || '').toUpperCase()}`,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 100 },
            }),
            ...(project.group_name
              ? [
                  new docx.Paragraph({
                    text: `GROUP: ${project.group_name.toUpperCase()}`,
                    alignment: docx.AlignmentType.CENTER,
                    spacing: { after: 100 },
                  }),
                ]
              : []),
            new docx.Paragraph({
              text: `REG NO: ${project.registration_number || 'N/A'}`,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 800 },
            }),
            new docx.Paragraph({
              text: `COURSE: ${(project.course_name || '').toUpperCase()}`,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 100 },
            }),
            new docx.Paragraph({
              text: `LEVEL: ${project.level || ''}`,
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 800 },
            }),
            new docx.Paragraph({
              text: new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }).toUpperCase(),
              alignment: docx.AlignmentType.CENTER,
              spacing: { after: 400 },
            }),
            new docx.Paragraph({ text: '', pageBreakBefore: true }),
            ...bodyChildren,
          ],
        },
      ],
    });

    const buffer = await docx.Packer.toBuffer(doc);
    const filename = `${project.course_name.replace(/\s+/g, '_')}_${project.registration_number}.docx`;
    const uint8Array = new Uint8Array(buffer);

    return new Response(uint8Array, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error('DOCX Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}