const pythonAiUrl = process.env.PYTHON_AI_URL || 'http://127.0.0.1:8001';

export async function analyzeWithPython(message, recentEntries = []) {
  const response = await fetch(`${pythonAiUrl}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      recentEntries,
    }),
  });

  if (!response.ok) {
    throw new Error(`Python AI service returned ${response.status}`);
  }

  return response.json();
}
