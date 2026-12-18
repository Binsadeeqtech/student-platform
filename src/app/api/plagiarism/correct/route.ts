import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text, matches } = await req.json();

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-key-here') {
      return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 });
    }

    const matchSummary = matches
      ?.map((m: any, i: number) => `Match ${i + 1}: ${m.text || m.matchedText || JSON.stringify(m)}`)
      .join('\n') || 'No specific matches provided';

    const SYSTEM_PROMPT = `
You are an academic writing assistant. Your task is to rewrite the student's text to remove plagiarism while keeping the original meaning and academic quality.

RULES:
1. Rewrite the text to reduce similarity to the flagged sources.
2. Keep the same academic tone and structure.
3. Do not change the meaning or key facts.
4. Return ONLY the corrected text, no explanations.
5. Include APA 7th citations where appropriate.
`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Original text:\n${text}\n\nFlagged matches:\n${matchSummary}\n\nRewrite the text to remove plagiarism.`,
          },
        ],
        temperature: 0.4,
      }),
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    return NextResponse.json({ correctedText: data.choices[0].message.content });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}