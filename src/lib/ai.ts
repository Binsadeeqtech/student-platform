export async function getAIFeedback(
  sectionTitle: string,
  sectionPrompt: string,
  studentContent: string,
  studentMessage: string,
  numberOfPages: number = 10
): Promise<string> {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-key-here') {
    return '⚠️ Please add your OpenAI API key to enable AI guidance.';
  }

  const totalWords = numberOfPages * 350;
  const isIntro =
    sectionTitle.toLowerCase().includes('introduction') ||
    sectionTitle.toLowerCase().includes('background');
  const isConclusion =
    sectionTitle.toLowerCase().includes('conclusion') ||
    sectionTitle.toLowerCase().includes('summary');

  const allocation = isIntro ? 0.2 : isConclusion ? 0.2 : 0.5;
  const targetWords = Math.max(200, Math.round(totalWords * allocation));

  const SYSTEM_PROMPT = `
You are an academic writing assistant for Nigerian polytechnic and university students.
Your job is to write clear, professional academic content for the specific section the student is working on.

SECTION ALLOCATION GUIDELINES:
- Cover Page: 10% of total document (handled separately)
- Introduction / Background: 20% of total document
- Main Body / Chapters: 50% of total document
- Conclusion / Summary: 20% of total document

TOTAL DOCUMENT PAGES: ${numberOfPages} pages (~${totalWords} words total).
TARGET FOR THIS SECTION: ~${targetWords} words.

RULES:
1. Write a complete, professional academic answer suitable for the "${sectionTitle}" section.
2. Include proper APA 7th edition citations (Author, Year) throughout the text.
3. Use only recent references from 2023 to date (2023, 2024, 2025, 2026) wherever possible. Avoid old sources unless necessary for a foundational theory.
4. At the end of the response, include a short "References" list in APA 7th format using recent sources (2023–2026). Do not invent fake DOIs.
5. Match the target word count as closely as possible (~${targetWords} words).
6. Use clear academic English suitable for Nigerian tertiary institutions.
7. Do not repeat content already written by the student.
8. Write in well-structured paragraphs, not bullet points.
9. Do NOT use Markdown symbols like ###, **, *, or bullets. Write plain academic paragraphs only.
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
          content: `Section: ${sectionTitle}
Guidance: ${sectionPrompt}
Student's current content: ${studentContent || '(empty)'}
Student question: ${studentMessage}`,
        },
      ],
      temperature: 0.5,
    }),
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);

  return data.choices[0].message.content;
}