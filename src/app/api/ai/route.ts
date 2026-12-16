import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAIFeedback } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const { sectionTitle, prompt, studentContent, studentMessage, projectId } = await req.json();

    let numberOfPages = 10;
    if (projectId) {
      const res = await pool.query('SELECT number_of_pages FROM projects WHERE id = $1', [projectId]);
      if (res.rows[0]?.number_of_pages) {
        numberOfPages = res.rows[0].number_of_pages;
      }
    }

    const aiResponse = await getAIFeedback(
      sectionTitle,
      prompt,
      studentContent,
      studentMessage,
      numberOfPages
    );

    return NextResponse.json({ reply: aiResponse });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 