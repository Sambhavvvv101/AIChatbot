const emotionLexicon = {
  overwhelmed: ['overwhelmed', 'burnout', 'pressure', 'burdened', 'exhausted', 'flooded', 'packed', 'too much'],
  anxious: ['anxious', 'anxiety', 'nervous', 'worried', 'panic', 'afraid', 'uneasy', 'restless', 'scared'],
  sad: ['sad', 'down', 'depressed', 'hopeless', 'lonely', 'upset', 'crying', 'hurt', 'heartbroken', 'miserable'],
  stressed: ['stress', 'stressed', 'tense', 'deadline', 'frustrated', 'irritated', 'under pressure', 'under stress'],
  calm: ['calm', 'peaceful', 'okay', 'stable', 'fine', 'relaxed', 'settled', 'steady', 'balanced'],
  happy: ['happy', 'great', 'good', 'excited', 'joyful', 'motivated', 'grateful', 'cheerful', 'better'],
  tired: ['tired', 'sleepy', 'drained', 'fatigue', 'fatigued', 'worn out', 'low energy', 'sleep deprived'],
  angry: ['angry', 'mad', 'furious', 'annoyed', 'resentful', 'irritated', 'rage', 'pissed'],
  lonely: ['left out', 'alone', 'isolated', 'ignored', 'unseen', 'abandoned', 'disconnected'],
  confused: ['confused', 'blank', 'lost', 'stuck', 'unclear', 'unsure', 'mixed up'],
  ashamed: ['ashamed', 'embarrassed', 'guilty', 'regret', 'worthless', 'disappointed in myself'],
  focused: ['productive', 'focused', 'clear minded', 'locked in', 'on track'],
};

const phraseBoosts = {
  overwhelmed: ['cant handle this', "can't handle this", 'too much for me', 'everything at once'],
  anxious: ['my chest feels tight', 'what if', 'overthinking', 'my heart is racing'],
  sad: ['feel like crying', 'feel empty', 'nothing feels good', 'i miss'],
  stressed: ['cant focus', "can't focus", 'too many deadlines', 'too many assignments'],
  tired: ['no energy', 'burned out', 'want to sleep all day', 'mentally drained'],
  lonely: ['no one understands', 'feel left out', 'nobody cares', 'i feel alone'],
  confused: ['dont know what to do', "don't know what to do", 'my mind is blank', 'i am lost'],
  ashamed: ['i hate myself', 'i messed everything up', 'i feel like a failure'],
  happy: ['things are going well', 'i feel amazing', 'today feels good'],
  calm: ['i feel at peace', 'i am okay now', 'i feel settled'],
  focused: ['i am locked in', 'i can finally focus', 'i feel clear'],
};

const suggestions = {
  overwhelmed: 'Take one small task at a time. A 5 minute reset, water break, and short breathing exercise can help reduce overload.',
  anxious: 'Try box breathing for one minute and write down the specific thought that is making you uneasy. Naming it often reduces intensity.',
  sad: 'Be gentle with yourself today. Consider journaling, reaching out to one trusted person, or stepping outside for a short walk.',
  stressed: 'Pause and reset your pace. A short stretch, a glass of water, and prioritizing your next one task can lower stress quickly.',
  calm: 'You seem fairly steady right now. This is a good moment to reinforce healthy habits like gratitude, sleep, and routine breaks.',
  happy: 'That is wonderful to hear. Try noting what contributed to this feeling so you can repeat the pattern later.',
  tired: 'Your mind may need recovery more than more effort. Try rest, hydration, and reducing one nonessential task today.',
  angry: 'Strong feelings need safe release. Step away briefly, slow your breathing, and write down what boundary or need feels ignored.',
  lonely: 'Connection matters here. If it feels possible, send one honest message to someone safe, even if it is short and simple.',
  confused: 'Try slowing the problem down on paper. Write what is happening, what feels unclear, and the next smallest thing you can decide.',
  ashamed: 'Please speak to yourself more gently than your inner critic wants to. One mistake or rough day does not define your worth.',
  focused: 'That clarity is valuable. Protect it by reducing distractions and using this momentum on your most important next step.',
  neutral: 'Thanks for sharing. If you want, tell me more about what happened today and I can offer a more personal suggestion.',
};

const followUps = {
  overwhelmed: 'What is the single biggest thing making today feel heavy?',
  anxious: 'Do you know what thought or situation is triggering this anxiety the most?',
  sad: 'Would it help to talk about what happened, or would you prefer a small coping step first?',
  stressed: 'Is this stress mostly from studies, work, relationships, or something else?',
  calm: 'What habit is helping you stay steady lately?',
  happy: 'What do you think helped you feel this way today?',
  tired: 'Have you been sleeping poorly, overworking, or feeling emotionally drained?',
  angry: 'Did something specific happen that made you feel unheard or disrespected?',
  lonely: 'Has something changed in your relationships lately, or do you just feel disconnected right now?',
  confused: 'What part feels most unclear right now: the situation, your emotions, or the next decision?',
  ashamed: 'Would it help to talk through what happened without judging yourself so harshly?',
  focused: 'What is helping you feel clear right now, and how can you protect that state?',
  neutral: 'Can you describe your day in one or two sentences?',
};

const crisisKeywords = [
  'suicide',
  'kill myself',
  'end my life',
  'self harm',
  'hurt myself',
  'want to die',
  'die',
  'not worth living',
];

function normalizeText(message) {
  return message
    .toLowerCase()
    .replace(/i'm/g, 'i am')
    .replace(/can't/g, 'cant')
    .replace(/don't/g, 'dont')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreEmotions(message) {
  const normalized = normalizeText(message);
  const scores = {};

  for (const [emotion, keywords] of Object.entries(emotionLexicon)) {
    scores[emotion] = keywords.reduce(
      (score, keyword) => score + (normalized.includes(keyword) ? 1 : 0),
      0
    );
  }

  for (const [emotion, phrases] of Object.entries(phraseBoosts)) {
    const bonus = phrases.reduce(
      (score, phrase) => score + (normalized.includes(phrase) ? 2 : 0),
      0
    );
    scores[emotion] = (scores[emotion] || 0) + bonus;
  }

  return scores;
}

function classifyEmotion(message) {
  const scores = scoreEmotions(message);
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  if (!ranked[0] || ranked[0][1] === 0) {
    return {
      primary: 'neutral',
      scores,
      secondary: null,
    };
  }

  return {
    primary: ranked[0][0],
    secondary: ranked[1] && ranked[1][1] > 0 ? ranked[1][0] : null,
    scores,
  };
}

function classifySentiment(emotion) {
  if (['happy', 'calm', 'focused'].includes(emotion)) {
    return 'positive';
  }

  if (['anxious', 'sad', 'stressed', 'overwhelmed', 'tired', 'angry', 'lonely', 'confused', 'ashamed'].includes(emotion)) {
    return 'negative';
  }

  return 'neutral';
}

function detectRisk(message) {
  const normalized = normalizeText(message);
  const flags = [];

  if (crisisKeywords.some((keyword) => normalized.includes(keyword))) {
    flags.push('crisis_language');
  }

  if (normalized.includes('alone') || normalized.includes('nobody') || normalized.includes('isolated')) {
    flags.push('isolation');
  }

  if (normalized.includes('cannot sleep') || normalized.includes('cant sleep') || normalized.includes('no sleep')) {
    flags.push('sleep_disruption');
  }

  if (normalized.includes('worthless') || normalized.includes('failure')) {
    flags.push('self_worth_drop');
  }

  return {
    riskLevel: flags.includes('crisis_language') ? 'high' : flags.length >= 2 ? 'moderate' : 'low',
    flags,
  };
}

export function analyzeMessage(message, context = {}) {
  const emotionData = classifyEmotion(message);
  const emotion = emotionData.primary;
  const sentiment = classifySentiment(emotion);
  const suggestion = suggestions[emotion] || suggestions.neutral;
  const risk = detectRisk(message);
  const nextPrompt = followUps[emotion] || followUps.neutral;
  const recentEmotion = context.recentEntries?.[0]?.emotion;
  const repeatedPattern = recentEmotion && recentEmotion === emotion;

  const reply =
    risk.riskLevel === 'high'
      ? 'I am really glad you said that out loud. Your safety matters most right now, and it would be best to reach a trusted person or emergency support immediately.'
      : repeatedPattern
      ? `Dr. Beep notices this feeling has shown up again as ${emotion}. That usually means it deserves gentle attention, not just willpower.`
      : sentiment === 'negative'
      ? `I am hearing signs of ${emotion}. You are not alone, and we can take this one step at a time.`
      : sentiment === 'positive'
        ? `It sounds like you are feeling ${emotion}. That is a strong place to build from.`
        : 'I am here with you. Tell me a little more so I can understand your mood better.';

  return {
    sentiment,
    emotion,
    secondaryEmotion: emotionData.secondary,
    suggestion,
    reply,
    nextPrompt,
    riskLevel: risk.riskLevel,
    flags: risk.flags,
    repeatedPattern: Boolean(repeatedPattern),
  };
}
