const resourceCatalog = [
  {
    id: 'breathing-reset',
    title: '1-Minute Breathing Reset',
    category: 'Calming',
    description: 'Inhale for 4 seconds, hold for 4, exhale for 4, and pause for 4. Repeat four rounds.',
  },
  {
    id: 'journal-prompt',
    title: 'Guided Journal Prompt',
    category: 'Reflection',
    description: 'Write: What happened, what am I feeling, what do I need, and what is one kind next step?',
  },
  {
    id: 'sleep-basics',
    title: 'Sleep Protection Tips',
    category: 'Wellness',
    description: 'Limit screens before bed, keep a fixed sleep time, and avoid heavy work right before sleeping.',
  },
  {
    id: 'exam-stress',
    title: 'Study Stress Reset',
    category: 'Students',
    description: 'Break large tasks into 25-minute sessions and take 5-minute decompression breaks between them.',
  },
  {
    id: 'body-scan',
    title: '2-Minute Body Scan',
    category: 'Grounding',
    description: 'Notice tension from head to toe, unclench your jaw, lower your shoulders, and slow your breath.',
  },
  {
    id: 'micro-joy',
    title: 'Micro Joy List',
    category: 'Mood Lift',
    description: 'Write down three tiny things that feel good right now: sunlight, tea, music, or even a small win.',
  },
];

const dailyRituals = [
  'Morning check-in: name your mood in one word before the day starts.',
  'Midday reset: drink water, stand up, and stretch for one minute.',
  'Evening reflection: note one heavy thing and one hopeful thing from the day.',
];

const urgentSupport = [
  'If you feel in immediate danger or may harm yourself, contact local emergency services right away.',
  'Reach out to a trusted family member, friend, counselor, or nearby professional support person.',
  'Use the website only as support assistance, not as a replacement for licensed mental health care.',
];

export function getResourceCatalog() {
  return {
    featured: resourceCatalog,
    dailyRituals,
    urgentSupport,
  };
}
