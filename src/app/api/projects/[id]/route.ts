import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // Get project
    const projectRes = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
    if (projectRes.rows.length === 0) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Get sections
    const sectionsRes = await pool.query('SELECT * FROM sections WHERE project_id = $1 ORDER BY id ASC', [id]);

    return NextResponse.json({
      project: projectRes.rows[0],
      sections: sectionsRes.rows
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { sectionKey, content } = await req.json();

    await pool.query(
      'UPDATE sections SET student_content = $1 WHERE project_id = $2 AND section_key = $3',
      [content, id, sectionKey]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}