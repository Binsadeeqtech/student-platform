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

    const { creditsToAdd, amount } = await req.json();
    if (!creditsToAdd || !amount) {
      return NextResponse.json({ error: 'Credits and amount required' }, { status: 400 });
    }

    // Get user info
    const userRes = await pool.query(
      'SELECT email, institution, registration_number FROM users WHERE id = $1',
      [decoded.userId]
    );
    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const user = userRes.rows[0];

    const merchantReference = `CREDIT_${decoded.userId}_${creditsToAdd}_${Date.now()}`;

    // Save pending transaction
    await pool.query(
      `INSERT INTO payment_transactions (user_id, merchant_reference, credits_to_add, amount, status)
       VALUES ($1, $2, $3, $4, 'pending')`,
      [decoded.userId, merchantReference, creditsToAdd, amount]
    );

    // Call Katpay
    const res = await fetch('https://api.katpay.co/v1/transfer-payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.KATPAY_SECRET_KEY}`,
      },
      body: JSON.stringify({
        amount,
        customer_name: user.email.split('@')[0],
        customer_email: user.email,
        callback_url: 'https://student-platform-kappa-ten.vercel.app/api/payment/webhook',
        merchant_reference: merchantReference,
        description: `Buy ${creditsToAdd} credits`,
        metadata: { userId: decoded.userId, creditsToAdd },
        success_url: 'https://student-platform-kappa-ten.vercel.app/payment/success',
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data?.message || 'Katpay error' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      checkoutUrl: data.data.checkout_url,
      reference: merchantReference,
    });
  } catch (error: any) {
    console.error('Payment init error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}