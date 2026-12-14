import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const result = await pool.query(
      `SELECT p.*, t.document_type 
       FROM projects p 
       LEFT JOIN document_templates t ON p.template_id = t.id 
       WHERE p.user_id = $1 
       ORDER BY p.created_at DESC`, 
      [decoded.userId]
    );

    return NextResponse.json({ projects: result.rows });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}