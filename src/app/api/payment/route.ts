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

    // For now, allow only 1 credit per account
    const userRes = await pool.query('SELECT credits FROM users WHERE id = $1', [decoded.userId]);
    if (userRes.rows[0]?.credits >= 1) {
      return NextResponse.json(
        { error: 'For now, each account is limited to 1 free credit. Payment is not yet active.' },
        { status: 403 }
      );
    }

    await pool.query('UPDATE users SET credits = 1 WHERE id = $1', [decoded.userId]);

    return NextResponse.json({ success: true, message: 'Credit added (limit 1).' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 