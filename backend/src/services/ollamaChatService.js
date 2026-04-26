const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.1:8b';

function buildRecentContext(recentEntries = []) {
  if (!recentEntries.length) {
    return 'No recent conversation turns are available yet.';
  }

  return recentEntries
    .slice()
    .reverse()
    .map((entry, index) => {
      const turn = index + 1;
      return [
        `Recent turn ${turn}:`,
        `User message: ${entry.message}`,
        `Detected emotion: ${entry.emotion}`,
        `Detected sentiment: ${entry.sentiment}`,
        `Past Dr. Beep reply: ${entry.reply}`,
      ].join('\n');
    })
    .join('\n\n');
}

function sanitizeJsonBlock(text) {
  return text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
}

export async function generateWithOllama({ message, analysis, recentEntries = [] }) {
  const prompt = [
    'You are Dr. Beep, a warm, emotionally intelligent AI mental wellness companion in a student project website.',
    'Do not claim to be a doctor or therapist. Do not diagnose.',
    'Use the provided emotion analysis context to craft a natural and supportive reply.',
    'Keep the tone empathetic, clear, and human.',
    'If risk level is high, calmly encourage immediate human support.',
    'Return strict JSON only with exactly these keys: reply, suggestion, nextPrompt.',
    '',
    `Current user message: ${message}`,
    '',
    'Detected analysis context:',
    `Primary emotion: ${analysis.emotion}`,
    `Secondary emotion: ${analysis.secondaryEmotion || 'none'}`,
    `Sentiment: ${analysis.sentiment}`,
    `Risk level: ${analysis.riskLevel}`,
    `Flags: ${(analysis.flags || []).join(', ') || 'none'}`,
    '',
    `Recent session context:\n${buildRecentContext(recentEntries)}`,
  ].join('\n');

  const response = await fetch(`${ollamaBaseUrl}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: ollamaModel,
      prompt,
      format: 'json',
      stream: false,
      options: {
        temperature: 0.7,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama returned ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const rawText = data.response?.trim();

  if (!rawText) {
    throw new Error('Ollama returned no response text.');
  }

  const parsed = JSON.parse(sanitizeJsonBlock(rawText));

  return {
    reply: parsed.reply?.trim(),
    suggestion: parsed.suggestion?.trim(),
    nextPrompt: parsed.nextPrompt?.trim(),
    model: data.model || ollamaModel,
  };
}
