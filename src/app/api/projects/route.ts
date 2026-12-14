import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    // --- CHECK CREDITS ---
    const userRes = await pool.query('SELECT credits FROM users WHERE id = $1', [decoded.userId]);
    if (userRes.rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    
    const credits = userRes.rows[0].credits;
    if (credits <= 0) {
      return NextResponse.json({ error: 'You have used your free trial. Please purchase credits to continue.' }, { status: 403 });
    }

    const { 
      documentType, institution, faculty, department, courseName, level, 
      questionText, numberOfPages, studentName, groupName 
    } = await req.json();

    // 1. Try to find an exact template
    let templateQuery = await pool.query(
      `SELECT id, structure_json FROM document_templates 
       WHERE document_type = $1 AND institution ILIKE $2`,
      [documentType, `%${institution}%`]
    );

    let templateId;
    let sectionsToCreate = [];

    if (templateQuery.rows.length > 0) {
      templateId = templateQuery.rows[0].id;
      sectionsToCreate = templateQuery.rows[0].structure_json.sections;
    } else {
      // 2. Generic template fallback
      let genericSections = [];
      if (documentType === 'project') {
        genericSections = [
          { key: "chapter_1_introduction", title: "Chapter 1: Introduction" },
          { key: "chapter_2_literature_review", title: "Chapter 2: Literature Review" },
          { key: "chapter_3_methodology", title: "Chapter 3: Methodology" },
          { key: "chapter_4_results", title: "Chapter 4: Results & Discussion" },
          { key: "chapter_5_conclusion", title: "Chapter 5: Conclusion" }
        ];
      } else if (documentType === 'seminar') {
        genericSections = [
          { key: "introduction", title: "Introduction" },
          { key: "literature_review", title: "Literature Review" },
          { key: "main_discussion", title: "Main Discussion" },
          { key: "conclusion", title: "Concluding Remarks" }
        ];
      } else {
        genericSections = [
          { key: "introduction", title: "Introduction" },
          { key: "body", title: "Main Body" },
          { key: "conclusion", title: "Conclusion" }
        ];
      }

      const newTemplate = await pool.query(
        `INSERT INTO document_templates (institution, document_type, structure_json) 
         VALUES ($1, $2, $3) RETURNING id`,
        [institution, documentType, JSON.stringify({ sections: genericSections })]
      );
      templateId = newTemplate.rows[0].id;
      sectionsToCreate = genericSections;
    }

    // 3. Create the project
    const projectResult = await pool.query(
      `INSERT INTO projects (
        user_id, template_id, course_name, level, question_text, 
        number_of_pages, student_name, group_name, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'draft') RETURNING id`,
      [
        decoded.userId, templateId, courseName, level, questionText, 
        numberOfPages, studentName, groupName
      ]
    );

    const projectId = projectResult.rows[0].id;

    // 4. Generate empty sections
    for (const section of sectionsToCreate) {
      await pool.query(
        `INSERT INTO sections (project_id, section_key, student_content) VALUES ($1, $2, '')`,
        [projectId, section.key]
      );
    }

    // --- DEDUCT 1 CREDIT ---
    await pool.query('UPDATE users SET credits = credits - 1 WHERE id = $1', [decoded.userId]);

    return NextResponse.json({ success: true, projectId });
  } catch (error: any) {
    console.error("Project Creation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}