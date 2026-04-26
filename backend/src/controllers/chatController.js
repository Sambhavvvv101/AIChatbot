import { MoodEntry } from '../models/MoodEntry.js';
import { analyzeMessage } from '../services/emotionService.js';
import { generateWithGemini, isGeminiConfigured } from '../services/geminiChatService.js';
import { generateWithOllama } from '../services/ollamaChatService.js';
import { analyzeWithPython } from '../services/pythonAiClient.js';

export async function analyzeChat(req, res) {
  const { message, sessionId = 'default-session' } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  let recentEntries = [];

  try {
    if (MoodEntry.db.readyState === 1) {
      recentEntries = await MoodEntry.find({ sessionId }).sort({ createdAt: -1 }).limit(3).lean();
    }
  } catch (error) {
    console.error('Failed to read recent entries:', error.message);
  }

  let analysis;
  let analysisSource = 'javascript-fallback';
  const fallbackReasons = [];

  try {
    analysis = await analyzeWithPython(message, recentEntries);
    analysisSource = analysis.source || 'python-ai-service';
  } catch (error) {
    console.warn('Python AI service unavailable, using JS fallback:', error.message);
    fallbackReasons.push(`python: ${error.message}`);
    analysis = analyzeMessage(message, { recentEntries });
  }

  let replySource = analysisSource;
  let modelUsed = null;

  if (isGeminiConfigured()) {
    try {
      const geminiReply = await generateWithGemini({
        message: message.trim(),
        analysis,
        recentEntries,
      });

      analysis = {
        ...analysis,
        reply: geminiReply.reply || analysis.reply,
        suggestion: geminiReply.suggestion || analysis.suggestion,
        nextPrompt: geminiReply.nextPrompt || analysis.nextPrompt,
      };

      replySource = 'gemini';
      modelUsed = geminiReply.model;
    } catch (error) {
      console.warn('Gemini reply generation unavailable, trying next fallback:', error.message);
      fallbackReasons.push(`gemini: ${error.message}`);
    }
  }

  try {
    if (replySource === analysisSource) {
      const ollamaReply = await generateWithOllama({
        message: message.trim(),
        analysis,
        recentEntries,
      });

      analysis = {
        ...analysis,
        reply: ollamaReply.reply || analysis.reply,
        suggestion: ollamaReply.suggestion || analysis.suggestion,
        nextPrompt: ollamaReply.nextPrompt || analysis.nextPrompt,
      };

      replySource = 'ollama';
      modelUsed = ollamaReply.model;
    }
  } catch (error) {
    console.warn('Ollama reply generation unavailable, using local reply:', error.message);
    fallbackReasons.push(`ollama: ${error.message}`);
  }

  let savedEntry = null;

  try {
    if (MoodEntry.db.readyState === 1) {
      savedEntry = await MoodEntry.create({
        sessionId,
        message: message.trim(),
        sentiment: analysis.sentiment,
        emotion: analysis.emotion,
        suggestion: analysis.suggestion,
        reply: analysis.reply,
        riskLevel: analysis.riskLevel,
        flags: analysis.flags,
      });
    }
  } catch (error) {
    console.error('Failed to save mood entry:', error.message);
  }

  return res.json({
    ...analysis,
    analysisSource,
    replySource,
    modelUsed,
    fallbackReasons,
    savedEntryId: savedEntry?._id ?? null,
  });
}

export async function testGemini(_req, res) {
  try {
    const geminiReply = await generateWithGemini({
      message: 'Give a short supportive test reply.',
      analysis: {
        emotion: 'neutral',
        secondaryEmotion: null,
        sentiment: 'neutral',
        riskLevel: 'low',
        flags: [],
      },
      recentEntries: [],
    });

    return res.json({
      ok: true,
      replySource: 'gemini',
      modelUsed: geminiReply.model,
      sample: geminiReply.reply,
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: error.message,
    });
  }
}

export async function getMoodHistory(req, res) {
  try {
    if (MoodEntry.db.readyState !== 1) {
      return res.json([]);
    }

    const { sessionId, limit = 12 } = req.query;
    const query = sessionId ? { sessionId } : {};

    const entries = await MoodEntry.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .lean();
    return res.json(entries);
  } catch (error) {
    console.error('Failed to load mood history:', error.message);
    return res.status(500).json({ error: 'Unable to fetch mood history.' });
  }
}

export async function clearSessionHistory(req, res) {
  try {
    if (MoodEntry.db.readyState !== 1) {
      return res.json({ deletedCount: 0 });
    }

    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required.' });
    }

    const result = await MoodEntry.deleteMany({ sessionId });
    return res.json({ deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Failed to clear session history:', error.message);
    return res.status(500).json({ error: 'Unable to clear session history.' });
  }
}

export async function getSessions(_req, res) {
  try {
    if (MoodEntry.db.readyState !== 1) {
      return res.json([]);
    }

    const sessions = await MoodEntry.aggregate([
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $group: {
          _id: '$sessionId',
          lastMessage: { $first: '$message' },
          lastEmotion: { $first: '$emotion' },
          updatedAt: { $first: '$createdAt' },
          totalEntries: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          sessionId: '$_id',
          lastMessage: 1,
          lastEmotion: 1,
          updatedAt: 1,
          totalEntries: 1,
        },
      },
      {
        $sort: {
          updatedAt: -1,
        },
      },
      {
        $limit: 20,
      },
    ]);

    return res.json(sessions);
  } catch (error) {
    console.error('Failed to list sessions:', error.message);
    return res.status(500).json({ error: 'Unable to fetch sessions.' });
  }
}
