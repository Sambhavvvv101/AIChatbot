import { MoodEntry } from '../models/MoodEntry.js';
import { getResourceCatalog } from '../services/resourceService.js';

export function getResources(_req, res) {
  return res.json(getResourceCatalog());
}

export async function getInsights(_req, res) {
  try {
    const { sessionId } = _req.query;

    if (MoodEntry.db.readyState !== 1) {
      return res.json({
        totalCheckIns: 0,
        dominantEmotion: 'No data yet',
        lastSentiment: 'No entries',
        streakInsight: 'Connect MongoDB Atlas to start real mood analytics.',
        sentimentBalance: {
          positive: 0,
          negative: 0,
          neutral: 0,
        },
      });
    }

    const query = sessionId ? { sessionId } : {};
    const entries = await MoodEntry.find(query).sort({ createdAt: -1 }).limit(30).lean();

    if (!entries.length) {
      return res.json({
        totalCheckIns: 0,
        dominantEmotion: 'No data yet',
        lastSentiment: 'No entries',
        streakInsight: 'Submit your first check-in to begin tracking patterns.',
        sentimentBalance: {
          positive: 0,
          negative: 0,
          neutral: 0,
        },
      });
    }

    return res.json(buildInsights(entries));
  } catch (error) {
    console.error('Failed to compute insights:', error.message);
    return res.status(500).json({ error: 'Unable to generate insights.' });
  }
}

function buildInsights(entries) {
  const emotionCounts = entries.reduce((accumulator, entry) => {
    accumulator[entry.emotion] = (accumulator[entry.emotion] || 0) + 1;
    return accumulator;
  }, {});
  const sentimentBalance = entries.reduce(
    (accumulator, entry) => {
      accumulator[entry.sentiment] = (accumulator[entry.sentiment] || 0) + 1;
      return accumulator;
    },
    { positive: 0, negative: 0, neutral: 0 }
  );

  const dominantEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0][0];
  const repeatedRecentEmotion =
    entries.length >= 2 && entries[0].emotion === entries[1].emotion ? entries[0].emotion : null;

  return {
    totalCheckIns: entries.length,
    dominantEmotion,
    lastSentiment: entries[0].sentiment,
    streakInsight: repeatedRecentEmotion
      ? `Your last two check-ins both suggest ${repeatedRecentEmotion}. That pattern may be worth addressing early.`
      : `Your recent check-ins most often point to ${dominantEmotion}. Use that pattern to tailor your self-care routine.`,
    sentimentBalance,
  };
}
