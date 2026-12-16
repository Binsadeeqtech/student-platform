export async function getAIFeedback(
  sectionTitle: string,
  sectionPrompt: string,
  studentContent: string,
  studentMessage: string
): Promise<string> {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-key-here') {
    return "⚠️ Please add your OpenAI API key to enable AI guidance.";
  }

  const SYSTEM_PROMPT = `
You are an academic writing assistant for Nigerian polytechnic and university students.
Your job is to help the student write their assignment, seminar, or final project by providing clear, professional academic content for the section they are working on.

RULES:
1. When the student asks a question (e.g., "What is Computer"), give a clear, professional academic answer suitable for the "${sectionTitle}" section.
2. Write the answer in full paragraphs with academic tone, ready for the student to copy into their writing space and edit if needed.
3. Keep the answer focused on the section type:
   - If section is "Introduction": introduce the topic, define key terms, state the background and purpose.
   - If section is "Main Body": explain points in detail with examples.
   - If section is "Conclusion": summarize the key points.
   - If section is a Project Chapter (e.g., Chapter 1, Chapter 2): follow standard academic project structure for that chapter.
4. Always consider the current section content if provided so you don't repeat what is already written.
5. Use simple, clear academic English suitable for Nigerian tertiary institutions.
6. Do not include placeholders like "[insert citation]" unless the student asks for references.
7. Keep responses between 1 to 3 paragraphs depending on the section.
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
Student question: ${studentMessage}`
        },
      ],
      temperature: 0.5,
    }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  return data.choices[0].message.content;
}