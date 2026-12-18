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

    const {
      documentType,
      institution,
      faculty,
      department,
      courseName,
      level,
      questionText,
      numberOfPages,
      studentName,
      groupName,
    } = await req.json();

    // Credit cost per document type
    const creditCost =
      documentType === 'project' ? 5 : documentType === 'seminar' ? 3 : 1;

    // Check user credits
    const userRes = await pool.query('SELECT credits FROM users WHERE id = $1', [decoded.userId]);
    if (userRes.rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const credits = userRes.rows[0].credits;
    if (credits < creditCost) {
      return NextResponse.json(
        {
          error: `You need ${creditCost} credit(s) for a ${documentType}, but you only have ${credits}. Please buy more credits.`,
        },
        { status: 403 }
      );
    }

    // Define structured sections based on document type
    let sectionsToCreate: { key: string; title: string }[] = [];

    if (documentType === 'project') {
      sectionsToCreate = [
        { key: 'chapter_1_1_background', title: 'CHAPTER ONE: INTRODUCTION — 1.1 Background of the Study' },
        { key: 'chapter_1_2_problems', title: '1.2 Statement of Problems' },
        { key: 'chapter_1_3_objectives', title: '1.3 Objectives of the Study' },
        { key: 'chapter_1_4_significance', title: '1.4 Significance of the Study' },
        { key: 'chapter_1_5_scope', title: '1.5 Scope of the Study' },
        { key: 'chapter_1_6_questions', title: '1.6 Research Questions' },
        { key: 'chapter_1_7_definitions', title: '1.7 Definition of Key Terms' },

        { key: 'chapter_2_1_literature', title: 'CHAPTER TWO: LITERATURE REVIEW — 2.1 Literature Review' },
        { key: 'chapter_2_2_empirical', title: '2.2 Empirical Literature' },
        { key: 'chapter_2_3_theoretical', title: '2.3 Theoretical Framework' },

        { key: 'chapter_3_1_intro', title: 'CHAPTER THREE: RESEARCH METHODOLOGY — 3.1 Introduction' },
        { key: 'chapter_3_2_design', title: '3.2 Research Design' },
        { key: 'chapter_3_3_population', title: '3.3 The Population' },
        { key: 'chapter_3_4_sample', title: '3.4 Sample Size' },
        { key: 'chapter_3_5_data_collection', title: '3.5 Method of Data Collection' },
        { key: 'chapter_3_6_data_analysis', title: '3.6 Method of Data Analysis' },
        { key: 'chapter_3_7_historical', title: '3.7 Historical Background' },

        { key: 'chapter_4_1_intro', title: 'CHAPTER FOUR: DATA PRESENTATION AND ANALYSIS — 4.1 Introduction' },
        { key: 'chapter_4_2_presentation', title: '4.2 Data Presentation' },
        { key: 'chapter_4_3_findings', title: '4.3 Summary of the Findings' },

        { key: 'chapter_5_1_summary', title: 'CHAPTER FIVE: SUMMARY, CONCLUSION AND RECOMMENDATIONS — 5.1 Summary' },
        { key: 'chapter_5_2_conclusion', title: '5.2 Conclusion' },
        { key: 'chapter_5_3_recommendations', title: '5.3 Recommendations' },
        { key: 'reference', title: 'References' },
        { key: 'appendix', title: 'Appendix' },
      ];
    } else if (documentType === 'assignment') {
      sectionsToCreate = [{ key: 'assignment_body', title: 'Assignment' }];
    } else {
      // Seminar
      sectionsToCreate = [
        { key: 'introduction', title: 'Introduction' },
        { key: 'literature_review', title: 'Literature Review' },
        { key: 'main_discussion', title: 'Main Discussion' },
        { key: 'conclusion', title: 'Concluding Remarks' },
      ];
    }

    // Ensure a template exists
    let templateQuery = await pool.query(
      `SELECT id FROM document_templates WHERE document_type = $1 AND institution ILIKE $2`,
      [documentType, `%${institution}%`]
    );

    let templateId;
    if (templateQuery.rows.length > 0) {
      templateId = templateQuery.rows[0].id;
    } else {
      const newTemplate = await pool.query(
        `INSERT INTO document_templates (institution, document_type, structure_json) 
         VALUES ($1, $2, $3) RETURNING id`,
        [institution, documentType, JSON.stringify({ sections: sectionsToCreate })]
      );
      templateId = newTemplate.rows[0].id;
    }

    // Create project
    const projectResult = await pool.query(
      `INSERT INTO projects (
        user_id, template_id, course_name, level, question_text, 
        number_of_pages, student_name, group_name, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'draft') RETURNING id`,
      [
        decoded.userId,
        templateId,
        courseName,
        level,
        questionText,
        numberOfPages,
        studentName,
        groupName,
      ]
    );

    const projectId = projectResult.rows[0].id;

    // Create sections
    for (const section of sectionsToCreate) {
      await pool.query(
        `INSERT INTO sections (project_id, section_key, student_content) VALUES ($1, $2, '')`,
        [projectId, section.key]
      );
    }

    // Deduct credits based on document type
    await pool.query('UPDATE users SET credits = credits - $1 WHERE id = $2', [
      creditCost,
      decoded.userId,
    ]);

    return NextResponse.json({ success: true, projectId });
  } catch (error: any) {
    console.error('Project Creation Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}