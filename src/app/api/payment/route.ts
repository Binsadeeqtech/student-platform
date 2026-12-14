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

    const { amount, creditsToAdd } = await req.json();

    // --- SIMULATED PAYMENT ---
    // Later, this is where you will verify a Paystack/Flutterwave transaction reference
    // For now, we trust the request locally.
    if (!amount || !creditsToAdd) {
      return NextResponse.json({ error: 'Invalid payment details' }, { status: 400 });
    }

    await pool.query('UPDATE users SET credits = credits + $1 WHERE id = $2', [creditsToAdd, decoded.userId]);

    return NextResponse.json({ success: true, message: `Payment successful! Added ${creditsToAdd} credits.` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}