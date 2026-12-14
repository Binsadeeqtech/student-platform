import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password, institution, registrationNumber } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Check if user exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Insert user
        const result = await pool.query(
      `INSERT INTO users (email, password_hash, institution, registration_number, credits, consent_given_at) 
       VALUES ($1, $2, $3, $4, 1, NOW()) RETURNING id, email, credits`,
      [email, passwordHash, institution, registrationNumber]
    );

    return NextResponse.json({ success: true, user: result.rows[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}