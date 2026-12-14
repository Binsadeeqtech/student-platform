import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await pool.query('SELECT tablename FROM pg_tables WHERE schemaname = $1', ['public']);
    return NextResponse.json({
      success: true,
      message: "Database connected successfully!",
      tables: result.rows.map((r) => r.tablename),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}