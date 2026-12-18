import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const payload = await req.text();
    const signature = req.headers.get('x-katpay-signature') || '';
    const timestamp = req.headers.get('x-katpay-timestamp') || '';

    if (!signature || !timestamp) {
      return NextResponse.json({ error: 'Missing signature headers' }, { status: 400 });
    }

    // Verify signature: HMAC-SHA256(timestamp + "." + payload, secret_key)
    const secretKey = process.env.KATPAY_SECRET_KEY || '';
    const expectedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(`${timestamp}.${payload}`)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const data = JSON.parse(payload);
    const event = data.event || data.event_type;

    if (event === 'transfer_payment.completed') {
      const payment = data.data;
      const reference = payment.merchant_reference;
      const userId = payment.metadata?.userId;
      const creditsToAdd = payment.metadata?.creditsToAdd;

      if (!userId || !creditsToAdd) {
        return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
      }

      // Check if already processed
      const txRes = await pool.query(
        'SELECT status FROM payment_transactions WHERE merchant_reference = $1',
        [reference]
      );
      if (txRes.rows.length > 0 && txRes.rows[0].status === 'completed') {
        return NextResponse.json({ received: true, note: 'Already processed' });
      }

      // Update transaction
      await pool.query(
        `UPDATE payment_transactions SET status = 'completed', completed_at = NOW() WHERE merchant_reference = $1`,
        [reference]
      );

      // Add credits to user
      await pool.query('UPDATE users SET credits = credits + $1 WHERE id = $2', [
        creditsToAdd,
        userId,
      ]);

      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}