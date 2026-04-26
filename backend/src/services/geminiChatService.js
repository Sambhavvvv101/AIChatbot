const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const geminiApiBaseUrl = process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';
const fallbackModels = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-2.5-flash-lite,gemini-2.0-flash-lite')
  .split(',')
  .map((model) => model.trim())
  .filter(Boolean);

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function buildRecentContext(recentEntries = []) {
  if (!recentEntries.length) {
    return 'No recent session history is available yet.';
  }

  return recentEntries
    .slice()
    .reverse()
    .map((entry, index) => {
      const turn = index + 1;
      return [
        `Turn ${turn}:`,
        `User message: ${entry.message}`,
        `Detected emotion: ${entry.emotion}`,
        `Detected sentiment: ${entry.sentiment}`,
        `Previous Dr. Beep reply: ${entry.reply}`,
      ].join('\n');
    })
    .join('\n\n');
}

function sanitizeJsonBlock(text) {
  return text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
}

function parseGeminiText(data) {
  return data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();
}

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

async function requestGemini({ model, prompt }) {
  const response = await fetch(`${geminiApiBaseUrl}/models/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 320,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    const error = new Error(`Gemini model ${model} returned ${response.status}: ${errorText}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

function shouldTryNextModel(error) {
  return [429, 500, 502, 503, 504].includes(error.status);
}

export async function generateWithGemini({ message, analysis, recentEntries = [] }) {
  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const prompt = [
    'You are Dr. Beep, a warm, emotionally intelligent AI mental wellness companion in a student project website.',
    'You are not a doctor or therapist. Do not diagnose or replace professional care.',
    'Use the emotion-analysis context to answer naturally and specifically.',
    'Keep the response concise, supportive, and practical.',
    'For high-risk language, prioritize immediate human support.',
    'Return strict JSON only with exactly these string keys: reply, suggestion, nextPrompt.',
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

  const modelsToTry = [...new Set([geminiModel, ...fallbackModels])];
  const errors = [];
  let data = null;
  let modelUsed = null;

  for (const model of modelsToTry) {
    try {
      data = await requestGemini({ model, prompt });
      modelUsed = model;
      break;
    } catch (error) {
      errors.push(error.message);

      if (!shouldTryNextModel(error)) {
        throw error;
      }

      await sleep(450);
    }
  }

  if (!data || !modelUsed) {
    throw new Error(`Gemini unavailable across configured models: ${errors.join(' | ')}`);
  }

  const rawText = parseGeminiText(data);

  if (!rawText) {
    throw new Error('Gemini returned no response text.');
  }

  const parsed = JSON.parse(sanitizeJsonBlock(rawText));

  return {
    reply: parsed.reply?.trim(),
    suggestion: parsed.suggestion?.trim(),
    nextPrompt: parsed.nextPrompt?.trim(),
    model: modelUsed,
  };
}
