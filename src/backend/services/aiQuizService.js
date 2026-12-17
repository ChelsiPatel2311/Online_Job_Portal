const OpenAI = require('openai');
const { generateLocalQuiz, normalizeQuestions } = require('./localQuizBank');

const extractJson = (text) => {
  if (!text) return null;
  const cleaned = String(text).replace(/```json/gi, '```').trim();
  const fenced = cleaned.match(/```([\s\S]*?)```/);
  const raw = (fenced ? fenced[1] : cleaned).trim();
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
};

const generateWithOpenAI = async ({ subject, difficulty, timeLimit, numberOfQuestions }) => {
  if (!process.env.OPENAI_API_KEY) return null;

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const prompt = `Create a multiple-choice quiz.
Subject: ${subject}
Difficulty: ${difficulty}
Number of questions: ${numberOfQuestions}
Time limit: ${timeLimit} minutes

Rules:
- Generate up to ${numberOfQuestions} unique MCQs (never more than 50).
- Each question has exactly 4 options.
- correctAnswer is a 0-based index.
- Include a short explanation.
- Return ONLY JSON: {"title":"","description":"","questions":[{"question":"","options":[{"text":""},{"text":""},{"text":""},{"text":""}],"correctAnswer":0,"explanation":""}]}`;

  try {
    if (typeof client.responses?.create === 'function') {
      const response = await client.responses.create({ model, input: prompt });
      return extractJson(response.output_text);
    }
  } catch (err) {
    console.warn('OpenAI responses API failed, trying chat.completions:', err.message);
  }

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    });
    return extractJson(completion.choices?.[0]?.message?.content);
  } catch (err) {
    console.warn('OpenAI chat.completions failed:', err.message);
    return null;
  }
};

const generateAIQuiz = async ({
  subject,
  difficulty,
  timeLimit,
  numberOfQuestions,
}) => {
  const count = Math.min(50, Math.max(1, Number(numberOfQuestions) || 10));
  const local = generateLocalQuiz({ subject, difficulty, numberOfQuestions: count });

  const ai = await generateWithOpenAI({
    subject,
    difficulty,
    timeLimit,
    numberOfQuestions: count,
  });

  const aiQuestions = normalizeQuestions(ai?.questions).slice(0, count);
  const merged = normalizeQuestions([
    ...aiQuestions,
    ...local.questions,
  ]).slice(0, count);

  if (!merged.length) {
    throw new Error('Failed to generate quiz questions');
  }

  return {
    title: ai?.title || local.title,
    description: ai?.description || local.description,
    questions: merged,
  };
};

module.exports = { generateAIQuiz };
