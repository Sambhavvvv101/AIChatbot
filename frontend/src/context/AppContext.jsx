import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const BOT_NAME = 'Dr. Beep';
const USER_KEY = 'smart-mental-health-user';
const SESSION_KEY = 'smart-mental-health-session';

const defaultConversation = [
  {
    role: 'assistant',
    text: `Namaste, I am ${BOT_NAME}. A tiny emotional support machine with a very serious stethoscope sound effect: beep.`,
  },
];

const AppContext = createContext(null);

function createSessionId() {
  return `session-${Date.now()}`;
}

function getFriendlyNetworkError(error) {
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return `Dr. Beep cannot reach the backend at ${apiBaseUrl}. Please keep the backend terminal running with npm run dev.`;
  }

  return error.message || 'Something went wrong while contacting Dr. Beep.';
}

export function AppProvider({ children }) {
  const [profileName, setProfileName] = useState(() => localStorage.getItem(USER_KEY) || 'Guest');
  const [profileDraft, setProfileDraft] = useState(() => localStorage.getItem(USER_KEY) || 'Guest');
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY) || 'demo-session');
  const [sessionDraft, setSessionDraft] = useState(() => localStorage.getItem(SESSION_KEY) || 'demo-session');
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [resources, setResources] = useState({ featured: [], urgentSupport: [], dailyRituals: [] });
  const [insights, setInsights] = useState(null);
  const [conversation, setConversation] = useState(defaultConversation);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [refreshStamp, setRefreshStamp] = useState('');

  useEffect(() => {
    localStorage.setItem(USER_KEY, profileName);
    setProfileDraft(profileName);
  }, [profileName]);

  useEffect(() => {
    localStorage.setItem(SESSION_KEY, sessionId);
    setSessionDraft(sessionId);
  }, [sessionId]);

  const stats = useMemo(() => {
    const positive = history.filter((entry) => entry.sentiment === 'positive').length;
    const negative = history.filter((entry) => entry.sentiment === 'negative').length;
    const neutral = history.filter((entry) => entry.sentiment === 'neutral').length;

    return [
      { label: 'Check-ins', value: insights?.totalCheckIns ?? history.length },
      { label: 'Positive', value: positive },
      { label: 'Negative', value: negative },
      { label: 'Neutral', value: neutral },
    ];
  }, [history, insights]);

  const chartData = useMemo(() => {
    const emotionCounts = history.reduce((acc, entry) => {
      acc[entry.emotion] = (acc[entry.emotion] || 0) + 1;
      return acc;
    }, {});

    const items = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = items[0]?.[1] || 1;

    return items.map(([emotion, count]) => ({
      emotion,
      count,
      width: `${(count / max) * 100}%`,
    }));
  }, [history]);

  function hydrateConversationFromHistory(entries) {
    if (!entries.length) {
      setConversation(defaultConversation);
      return;
    }

    const rebuiltConversation = [
      defaultConversation[0],
      ...[...entries].reverse().flatMap((entry) => [
        { role: 'user', text: entry.message },
        { role: 'assistant', text: `${entry.reply} ${entry.suggestion}` },
      ]),
    ];

    setConversation(rebuiltConversation);
  }

  async function loadData(targetSessionId = sessionId) {
    try {
      const [historyResponse, sessionsResponse, resourcesResponse, insightsResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/api/chat/history?sessionId=${targetSessionId}&limit=20`),
        fetch(`${apiBaseUrl}/api/chat/sessions`),
        fetch(`${apiBaseUrl}/api/support/resources`),
        fetch(`${apiBaseUrl}/api/support/insights?sessionId=${targetSessionId}`),
      ]);

      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        setHistory(historyData);
        hydrateConversationFromHistory(historyData);
      }

      if (sessionsResponse.ok) {
        setSessions(await sessionsResponse.json());
      }

      if (resourcesResponse.ok) {
        setResources(await resourcesResponse.json());
      }

      if (insightsResponse.ok) {
        setInsights(await insightsResponse.json());
      }

      setRefreshStamp(new Date().toLocaleTimeString());
    } catch (loadError) {
      setError(getFriendlyNetworkError(loadError));
    }
  }

  useEffect(() => {
    loadData(sessionId);
  }, [sessionId]);

  async function refreshDashboard() {
    setError('');
    await loadData(sessionId);
  }

  function saveProfile() {
    const nextName = profileDraft.trim() || 'Guest';
    setProfileName(nextName);
    setProfileDraft(nextName);
    setError('');
  }

  function loadSelectedSession() {
    const nextSession = sessionDraft.trim() || 'demo-session';
    setSessionId(nextSession);
    setAnalysis(null);
    setError('');
  }

  function loadNamedSession(nextSession) {
    setSessionId(nextSession);
    setAnalysis(null);
    setError('');
  }

  function startFreshChat() {
    const nextSession = createSessionId();
    setSessionId(nextSession);
    setSessionDraft(nextSession);
    setHistory([]);
    setInsights(null);
    setAnalysis(null);
    setMessage('');
    setConversation(defaultConversation);
    setRefreshStamp(new Date().toLocaleTimeString());
    setError('');
  }

  async function clearCurrentSession() {
    try {
      const response = await fetch(`${apiBaseUrl}/api/chat/history`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });

      if (!response.ok) {
        throw new Error('Unable to clear this session right now.');
      }

      setHistory([]);
      setInsights({
        totalCheckIns: 0,
        dominantEmotion: 'No data yet',
        lastSentiment: 'No entries',
        streakInsight: 'Fresh session cleared. Start a new chat whenever you are ready.',
        sentimentBalance: { positive: 0, negative: 0, neutral: 0 },
      });
      setAnalysis(null);
      setMessage('');
      setConversation(defaultConversation);
      setRefreshStamp(new Date().toLocaleTimeString());
      await loadData(sessionId);
      setError('');
    } catch (clearError) {
      setError(getFriendlyNetworkError(clearError));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!message.trim()) {
      setError('Please type how you are feeling first.');
      return;
    }

    const userMessage = message.trim();
    setConversation((current) => [...current, { role: 'user', text: userMessage }]);
    setStatus('loading');
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/chat/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, sessionId }),
      });

      if (!response.ok) {
        throw new Error('Unable to analyze the message right now.');
      }

      const data = await response.json();
      setAnalysis(data);
      setConversation((current) => [
        ...current,
        { role: 'assistant', text: `${data.reply} ${data.nextPrompt}` },
      ]);
      await loadData(sessionId);
    } catch (submitError) {
      setError(getFriendlyNetworkError(submitError));
    } finally {
      setStatus('idle');
    }
  }

  const value = {
    BOT_NAME,
    apiBaseUrl,
    profileName,
    profileDraft,
    setProfileDraft,
    sessionId,
    sessionDraft,
    setSessionDraft,
    message,
    setMessage,
    analysis,
    history,
    sessions,
    resources,
    insights,
    conversation,
    status,
    error,
    refreshStamp,
    stats,
    chartData,
    refreshDashboard,
    saveProfile,
    loadSelectedSession,
    loadNamedSession,
    startFreshChat,
    clearCurrentSession,
    handleSubmit,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }

  return context;
}
