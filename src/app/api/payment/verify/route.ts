import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { merchantReference } = await req.json();
    if (!merchantReference) {
      return NextResponse.json({ error: 'Missing reference' }, { status: 400 });
    }

    // 1. Check if already processed
    const txRes = await pool.query(
      'SELECT status FROM payment_transactions WHERE merchant_reference = $1',
      [merchantReference]
    );
    if (txRes.rows.length > 0 && txRes.rows[0].status === 'completed') {
      return NextResponse.json({ success: true, note: 'Already processed' });
    }

    // 2. Verify with Katpay (requires Authorization + api-key headers)
    const verifyRes = await fetch(
      `https://api.katpay.co/v1/transfer-payments/verify/${merchantReference}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.KATPAY_SECRET_KEY}`,
          'api-key': process.env.KATPAY_PUBLIC_KEY || '',
          'Content-Type': 'application/json',
        },
      }
    );

    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) {
      console.error('Katpay verify error:', verifyData);
      return NextResponse.json(
        { error: verifyData?.message || 'Verification failed' },
        { status: 500 }
      );
    }

    const payment = verifyData.data || verifyData;
    const status = payment.status;

    if (status !== 'completed') {
      return NextResponse.json({
        success: false,
        status,
        message: 'Payment not completed yet',
      });
    }

    // 3. Update transaction and add credits
    const txDetails = await pool.query(
      'SELECT user_id, credits_to_add FROM payment_transactions WHERE merchant_reference = $1',
      [merchantReference]
    );

    if (txDetails.rows.length === 0) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    const { user_id, credits_to_add } = txDetails.rows[0];

    await pool.query(
      `UPDATE payment_transactions SET status = 'completed', completed_at = NOW() WHERE merchant_reference = $1`,
      [merchantReference]
    );

    await pool.query('UPDATE users SET credits = credits + $1 WHERE id = $2', [
      credits_to_add,
      user_id,
    ]);

    return NextResponse.json({ success: true, creditsAdded: credits_to_add });
  } catch (error: any) {
    console.error('Verify error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}