import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

export const maxDuration = 120; // 2 minutes max (Hobby plan allows up to 300s)

async function extractTextFromFile(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (name.endsWith('.txt')) {
    return buffer.toString('utf-8');
  }

  if (name.endsWith('.docx')) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (name.endsWith('.pdf')) {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }

  throw new Error('Unsupported file type. Please upload .docx, .pdf, or .txt');
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const pastedText = formData.get('text') as string | null;

    let text = '';

    if (file && file.size > 0) {
      text = await extractTextFromFile(file);
    } else if (pastedText) {
      text = pastedText;
    } else {
      return NextResponse.json({ error: 'Please upload a file or paste text' }, { status: 400 });
    }

    const cleanText = text.trim();
    const wordCount = cleanText ? cleanText.split(/\s+/).length : 0;

    if (wordCount < 20) {
      return NextResponse.json(
        { error: 'Text must be at least 20 words for plagiarism check' },
        { status: 400 }
      );
    }

    // Credit rule: 1-1000 words = 1 credit, 1001-2000 words = 2 credits, etc.
    const creditsNeeded = Math.ceil(wordCount / 1000);

    const userRes = await pool.query('SELECT credits FROM users WHERE id = $1', [decoded.userId]);
    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userCredits = userRes.rows[0].credits;
    if (userCredits < creditsNeeded) {
      return NextResponse.json(
        {
          error: `You have ${wordCount} words, which requires ${creditsNeeded} credit(s). You only have ${userCredits} credit(s). Please buy more credits.`,
        },
        { status: 403 }
      );
    }

    const apiKey = process.env.QUETEXT_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Plagiarism service not configured' }, { status: 500 });
    }

    // Step 1: Submit report to Quetext
    const submitRes = await fetch('https://api.quetext.com/api/v2/report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({ text: cleanText }),
    });

    const submitData = await submitRes.json();

    if (!submitRes.ok) {
      if (submitRes.status === 402) {
        return NextResponse.json(
          { error: 'Plagiarism service balance is low. Please contact admin.' },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { error: submitData?.message || 'Failed to submit to Quetext' },
        { status: 500 }
      );
    }

    const reportId = submitData?.data?.id || submitData?.id;

    if (!reportId) {
      return NextResponse.json({ error: 'Invalid response from plagiarism service' }, { status: 500 });
    }

    // Step 2: Poll until progress reaches 1.0 (completed)
    let reportData = null;
    let attempts = 0;
    const maxAttempts = 40; // 40 attempts × 2.5s = 100 seconds max (within 120s maxDuration)

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 2500)); // Poll every 2.5 seconds

      const progressRes = await fetch(`https://api.quetext.com/api/v2/report-progress/${reportId}`, {
        headers: { 'x-api-key': apiKey },
      });
      const progressData = await progressRes.json();

      // Quetext returns progress as a number from 0 to 1
            // Quetext returns an array with a capitalized "Progress" field
      const progress = progressData?.data?.[0]?.Progress ?? 0;

      if (progress >= 1) {
        // Report is complete, fetch the full results
        const resultRes = await fetch(`https://api.quetext.com/api/v2/report/${reportId}`, {
          headers: { 'x-api-key': apiKey },
        });
        reportData = await resultRes.json();
        break;
      }

      attempts++;
    }

    if (!reportData) {
      return NextResponse.json(
        { error: 'Plagiarism check timed out. Please try again or use shorter text.' },
        { status: 500 }
      );
    }

    // Step 3: Deduct the exact number of credits
    await pool.query('UPDATE users SET credits = credits - $1 WHERE id = $2', [
      creditsNeeded,
      decoded.userId,
    ]);

    // Step 4: Parse Quetext response (handle various possible shapes)
    const report = reportData?.data || reportData;
    const similarityScore =
      report?.similarityScore ??
      report?.score ??
      report?.plagiarism_score ??
      report?.similarity?.score ??
      0;
    const matches =
      report?.matches ||
      report?.sources ||
      report?.results ||
      report?.similarity?.matches ||
      [];

    return NextResponse.json({
      success: true,
      wordCount,
      creditsUsed: creditsNeeded,
      similarityScore,
      matches,
      reportId,
      extractedText: cleanText,
    });
  } catch (error: any) {
    console.error('Plagiarism Error:', error);
    return NextResponse.json({ error: error.message || 'Plagiarism check failed' }, { status: 500 });
  }
}