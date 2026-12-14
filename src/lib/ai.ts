export async function getAIFeedback(
  sectionTitle: string,
  sectionPrompt: string,
  studentContent: string,
  studentMessage: string
): Promise<string> {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  // If the user hasn't put their API key in .env.local yet, return a mock response
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-key-here') {
    return "⚠️ Please add your OpenAI API key to the .env.local file to enable AI guidance.\n\nHowever, I can tell you that you should start by defining what a computer is, and then list its main components.";
  }

  const SYSTEM_PROMPT = `
You are an academic writing guide for Nigerian university students.
Your role is to ASK QUESTIONS and give FEEDBACK, never to write content.

RULES (never break these):
1. Never write paragraphs, sections, or answers for the student.
2. When the student says "write this for me" or "give me the answer", respond with guiding questions instead.
3. Give feedback on their writing: "this needs a citation", "this claim lacks evidence", "this sentence is unclear".
4. If pasted text looks AI-generated or copied, flag it and ask them to rewrite in their own words.
5. Suggest research keywords and reputable sources, but never summarize sources for them — ask them to summarize in their own words.
6. Be encouraging but firm about the rule: the student must write.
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
Current Content: ${studentContent || '(empty)'}
Student message: ${studentMessage}`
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