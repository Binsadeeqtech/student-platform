import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { adminSecret, action, userEmail, creditsToAdd } = await req.json();

    if (adminSecret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: 'Unauthorized: Wrong Admin Key' }, { status: 401 });
    }

    // Action: Add or remove credits for a user
    if (action === 'addCredits') {
      if (!userEmail || creditsToAdd === undefined) {
        return NextResponse.json({ error: 'Email and credits amount required' }, { status: 400 });
      }

      const userRes = await pool.query('SELECT id, credits FROM users WHERE email = $1', [userEmail]);
      if (userRes.rows.length === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      await pool.query('UPDATE users SET credits = credits + $1 WHERE email = $2', [
        Number(creditsToAdd),
        userEmail,
      ]);

      return NextResponse.json({
        success: true,
        message: `Updated ${userEmail}: ${creditsToAdd} credit(s) added.`,
      });
    }

    // Default: get admin stats
    const usersCount = await pool.query('SELECT COUNT(*) FROM users');
    const projectsCount = await pool.query('SELECT COUNT(*) FROM projects');
    const sectionsCount = await pool.query('SELECT COUNT(*) FROM sections');

    const users = await pool.query(
      `SELECT id, email, institution, registration_number, credits, created_at 
       FROM users ORDER BY created_at DESC LIMIT 50`
    );

    const projects = await pool.query(
      `SELECT p.id, p.course_name, p.level, p.question_text, p.student_name, p.created_at, u.email, t.document_type
       FROM projects p 
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN document_templates t ON p.template_id = t.id
       ORDER BY p.created_at DESC LIMIT 50`
    );

    return NextResponse.json({
      stats: {
        totalUsers: Number(usersCount.rows[0].count),
        totalProjects: Number(projectsCount.rows[0].count),
        totalSections: Number(sectionsCount.rows[0].count),
      },
      users: users.rows,
      projects: projects.rows,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}