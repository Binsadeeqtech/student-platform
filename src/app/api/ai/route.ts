import { NextResponse } from 'next/server';
import { getAIFeedback } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const { sectionTitle, prompt, studentContent, studentMessage } = await req.json();

    const aiResponse = await getAIFeedback(
      sectionTitle,
      prompt,
      studentContent,
      studentMessage
    );

    return NextResponse.json({ reply: aiResponse });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}