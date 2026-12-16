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

  // Calculate word budget based on section allocation
  // Assume ~350 words per page
  const totalWords = numberOfPages * 350;
  const allocation = sectionTitle.toLowerCase().includes('introduction')
    ? 0.2
    : sectionTitle.toLowerCase().includes('conclusion')
      ? 0.2
      : sectionTitle.toLowerCase().includes('chapter') || sectionTitle.toLowerCase().includes('body') || sectionTitle.toLowerCase().includes('literature') || sectionTitle.toLowerCase().includes('method') || sectionTitle.toLowerCase().includes('result')
        ? 0.5
        : 0.2;

  const targetWords = Math.max(200, Math.round(totalWords * allocation));

  const SYSTEM_PROMPT = `
You are an academic writing assistant for Nigerian polytechnic and university students.
Your job is to write clear, professional academic content for the specific section the student is working on.

SECTION ALLOCATION GUIDELINES:
- Cover Page: 10% of total document (handled separately)
- Introduction: 20% of total document
- Main Body / Chapters: 50% of total document
- Conclusion: 20% of total document

TOTAL DOCUMENT PAGES: ${numberOfPages} pages (~${totalWords} words total).
TARGET FOR THIS SECTION: ~${targetWords} words.

RULES:
1. Write a complete, professional academic answer suitable for the "${sectionTitle}" section.
2. If the student asks a question like "What is Computer", answer it academically in full paragraphs.
3. Match the target word count as closely as possible (~${targetWords} words).
4. Use simple, clear academic English suitable for Nigerian tertiary institutions.
5. Do not include placeholders like "[insert citation]" unless requested.
6. Write in well-structured paragraphs, not bullet points.
7. Do not repeat content already written by the student.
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