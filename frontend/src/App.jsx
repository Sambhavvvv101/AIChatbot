import { useEffect, useMemo, useState } from 'react';
import './App.css';

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const BOT_NAME = 'Dr. Beep';
const USER_KEY = 'smart-mental-health-user';
const SESSION_KEY = 'smart-mental-health-session';
const defaultConversation = [
  {
    role: 'assistant',
    text: `Namaste, I am ${BOT_NAME}. Part emotional support guide, part overdramatic dashboard wizard. Tell me how you are feeling.`,
  },
];

const objectiveCards = [
  {
    title: 'AI Chatbot Support',
    text: 'A private digital space where users can describe thoughts and feelings in natural conversation.',
  },
  {
    title: 'NLP-Based Understanding',
    text: 'Messages are interpreted for emotional context so the chatbot can respond in a meaningful way.',
  },
  {
    title: 'Sentiment Detection',
    text: 'The system identifies emotional direction such as positive, negative, or neutral and tracks patterns.',
  },
  {
    title: 'Personalized Suggestions',
    text: 'Supportive actions, motivational guidance, and practical calming steps are suggested from the detected mood.',
  },
];

const quickPrompts = [
  'I feel stressed about exams and deadlines.',
  'I am feeling lonely and low today.',
  'I am doing okay, just tired and mentally drained.',
  'I finally feel calm and a bit more hopeful.',
];

const featureList = [
  'Emotion-aware chatbot replies',
  'Mood history with pattern tracking',
  'Wellness resources and grounding exercises',
  'Safer response flow with risk alerts',
];

function createSessionId() {
  return `session-${Date.now()}`;
}

function App() {
  const [profileName, setProfileName] = useState(() => localStorage.getItem(USER_KEY) || 'Guest');
  const [profileDraft, setProfileDraft] = useState(() => localStorage.getItem(USER_KEY) || 'Guest');
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY) || 'demo-session');
  const [sessionDraft, setSessionDraft] = useState(() => localStorage.getItem(SESSION_KEY) || 'demo-session');
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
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

    const items = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const max = items[0]?.[1] || 1;

    return items.map(([emotion, count]) => ({
      emotion,
      count,
      width: `${(count / max) * 100}%`,
    }));
  }, [history]);

  const hydrateConversationFromHistory = (entries) => {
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
  };

  const loadData = async () => {
    try {
      const [historyResponse, resourcesResponse, insightsResponse] = await Promise.all([
        fetch(`${apiBaseUrl}/api/chat/history?sessionId=${sessionId}&limit=20`),
        fetch(`${apiBaseUrl}/api/support/resources`),
        fetch(`${apiBaseUrl}/api/support/insights?sessionId=${sessionId}`),
      ]);

      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        setHistory(historyData);
        hydrateConversationFromHistory(historyData);
      }

      if (resourcesResponse.ok) {
        setResources(await resourcesResponse.json());
      }

      if (insightsResponse.ok) {
        setInsights(await insightsResponse.json());
      }

      setRefreshStamp(new Date().toLocaleTimeString());
    } catch {
      setError('Some live support data could not be loaded, but the interface is still usable.');
    }
  };

  useEffect(() => {
    loadData();
  }, [sessionId]);

  const refreshDashboard = async () => {
    setError('');
    await loadData();
  };

  const loadSelectedSession = async () => {
    const nextSession = sessionDraft.trim() || 'demo-session';
    setSessionId(nextSession);
    setAnalysis(null);
    setError('');
  };

  const saveProfile = () => {
    const nextProfile = profileDraft.trim() || 'Guest';
    setProfileName(nextProfile);
    setError('');
  };

  const startFreshChat = async () => {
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
  };

  const clearCurrentSession = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/chat/history`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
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
      setError('');
    } catch (clearError) {
      setError(clearError.message);
    }
  };

  const handleSubmit = async (event) => {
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
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage, sessionId }),
      });

      if (!response.ok) {
        throw new Error('Unable to analyze the message right now.');
      }

      const data = await response.json();
      setAnalysis(data);
      setConversation((current) => [
        ...current,
        {
          role: 'assistant',
          text: `${data.reply} ${data.nextPrompt}`,
        },
      ]);
      await loadData();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setStatus('idle');
    }
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">Dr. Beep HQ</span>
          <h3>Smart Mental Health Companion</h3>
        </div>
        <nav className="topnav">
          <a href="#dashboard">Dashboard</a>
          <a href="#chatbot">Chatbot</a>
          <a href="#wellness-lab">Wellness Lab</a>
        </nav>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Smart Mental Health Companion</span>
          <h1>A fuller AI-assisted emotional support website for your project.</h1>
          <p className="lead">
            This build now combines a conversation interface, sentiment detection,
            wellness guidance, mood tracking, safety-focused responses, and
            supportive self-help resources in one student-project MVP.
          </p>
          <div className="hero-badges">
            <span className="mini-badge">AI Chatbot</span>
            <span className="mini-badge">Mood Tracking</span>
            <span className="mini-badge">Wellness Guidance</span>
          </div>
          <div className="hero-actions">
            <a href="#chatbot" className="primary-link">
              Open Chatbot
            </a>
            <a href="#dashboard" className="secondary-link">
              View Dashboard
            </a>
          </div>
        </div>

        <aside className="hero-panel">
          <p className="panel-label">Current system scope</p>
          <ul className="focus-list">
            {featureList.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="dashboard-header" id="dashboard">
        <div className="section-heading">
          <span className="eyebrow">Dashboard</span>
          <h2>Live mood overview</h2>
          <p>Refresh the analytics and reload previous chat history whenever you want.</p>
        </div>
        <div className="dashboard-tools">
          <button type="button" className="secondary-button" onClick={refreshDashboard}>
            Refresh Dashboard
          </button>
          <span className="refresh-stamp">Last sync: {refreshStamp || 'Not synced yet'}</span>
        </div>
      </section>

      <section className="profile-section">
        <article className="note-card">
          <span className="eyebrow">Profile</span>
          <h2>Hello, {profileName}</h2>
          <p>Your chat history is tied to this local profile session.</p>
          <div className="profile-controls">
            <input
              type="text"
              value={profileDraft}
              onChange={(event) => setProfileDraft(event.target.value)}
              placeholder="Enter your name"
            />
            <input
              type="text"
              value={sessionDraft}
              onChange={(event) => setSessionDraft(event.target.value || 'demo-session')}
              placeholder="Session id"
            />
            <button type="button" className="secondary-button" onClick={saveProfile}>
              Save User Name
            </button>
            <button type="button" className="secondary-button" onClick={loadSelectedSession}>
              Load This Session
            </button>
            <button type="button" className="secondary-button" onClick={startFreshChat}>
              Start Fresh Session
            </button>
            <button type="button" className="secondary-button danger-button" onClick={clearCurrentSession}>
              Clear Current Chat
            </button>
          </div>
          <p className="session-meta">Active session: {sessionId}</p>
        </article>
      </section>

      <section className="stats-section">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span className="stat-label">{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>

      <section className="sentiment-strip">
        <article className="note-card">
          <span className="eyebrow">Sentiment Balance</span>
          <h2>Recent emotional mix</h2>
          <div className="sentiment-meter">
            <div
              className="sentiment-fill positive"
              style={{ width: `${((insights?.sentimentBalance?.positive || 0) / Math.max(insights?.totalCheckIns || 1, 1)) * 100}%` }}
            ></div>
            <div
              className="sentiment-fill neutral"
              style={{ width: `${((insights?.sentimentBalance?.neutral || 0) / Math.max(insights?.totalCheckIns || 1, 1)) * 100}%` }}
            ></div>
            <div
              className="sentiment-fill negative"
              style={{ width: `${((insights?.sentimentBalance?.negative || 0) / Math.max(insights?.totalCheckIns || 1, 1)) * 100}%` }}
            ></div>
          </div>
          <div className="sentiment-legend">
            <span>Positive: {insights?.sentimentBalance?.positive || 0}</span>
            <span>Neutral: {insights?.sentimentBalance?.neutral || 0}</span>
            <span>Negative: {insights?.sentimentBalance?.negative || 0}</span>
          </div>
        </article>
      </section>

      <section className="objectives-section" id="objectives">
        {objectiveCards.map((card) => (
          <article className="objective-card" key={card.title}>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </article>
        ))}
      </section>

      <section className="workspace-section" id="chatbot">
        <div className="chat-panel">
          <div className="section-heading">
            <span className="eyebrow">Chatbot</span>
            <h2>Talk to {BOT_NAME}</h2>
            <p>Use a natural sentence. The system will analyze mood, emotion, and supportive next steps.</p>
          </div>

          <div className="prompt-row">
            {quickPrompts.map((prompt) => (
              <button
                type="button"
                className="prompt-chip"
                key={prompt}
                onClick={() => setMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="conversation-card">
            {conversation.map((item, index) => (
              <article className={`bubble ${item.role}`} key={`${item.role}-${index}`}>
                <span className="bubble-role">{item.role === 'assistant' ? BOT_NAME : 'You'}</span>
                <p>{item.text}</p>
              </article>
            ))}
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <label htmlFor="message" className="input-label">
              Share your current emotional state
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Example: I feel anxious and overwhelmed because I have too much work pending."
              rows="5"
            />
            {error ? <p className="error-text">{error}</p> : null}
            <button type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? 'Analyzing...' : 'Send message'}
            </button>
          </form>
        </div>

        <div className="sidebar-stack">
          <div className="analysis-card">
            <div className="section-heading">
              <span className="eyebrow">Live Analysis</span>
              <h2>Emotion result</h2>
            </div>

            {analysis ? (
              <>
                {analysis.riskLevel === 'high' ? (
                  <div className="alert-banner">High-risk language detected. Please seek immediate human support.</div>
                ) : null}
                {analysis.repeatedPattern ? (
                  <div className="soft-banner">Dr. Beep spotted a repeating emotion pattern in your recent check-ins.</div>
                ) : null}
                <div className="analysis-topline">
                  <span className={`tag ${analysis.sentiment}`}>{analysis.sentiment}</span>
                  <span className="emotion-pill">Primary: {analysis.emotion}</span>
                  {analysis.secondaryEmotion ? (
                    <span className="emotion-pill">Secondary: {analysis.secondaryEmotion}</span>
                  ) : null}
                </div>
                <p className="reply">{analysis.reply}</p>
                <div className="stacked-copy">
                  <div>
                    <h3>Suggested support</h3>
                    <p>{analysis.suggestion}</p>
                  </div>
                  <div>
                    <h3>Follow-up prompt</h3>
                    <p>{analysis.nextPrompt}</p>
                  </div>
                  <div>
                    <h3>Risk level</h3>
                    <p>{analysis.riskLevel}</p>
                  </div>
                </div>
              </>
            ) : (
              <p>Submit a message to see emotion analysis, suggestions, and a follow-up coaching prompt.</p>
            )}
          </div>

          <div className="history-panel">
            <div className="section-heading">
              <span className="eyebrow">Mood Tracking</span>
              <h2>Recent check-ins</h2>
            </div>

            <div className="history-list">
              {history.length ? (
                history.map((entry) => (
                  <article className="history-item" key={entry._id}>
                    <div className="history-meta">
                      <span className={`tag ${entry.sentiment}`}>{entry.sentiment}</span>
                      <span>{entry.emotion}</span>
                      <span className={`risk-chip ${entry.riskLevel}`}>{entry.riskLevel}</span>
                    </div>
                    <p>{entry.message}</p>
                  </article>
                ))
              ) : (
                <article className="history-item empty">
                  <p>No stored mood history yet. Add your `MONGO_URI` to enable database tracking.</p>
                </article>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="insights-section">
        <article className="note-card">
          <span className="eyebrow">Pattern Insight</span>
          <h2>{insights?.dominantEmotion || 'No dominant emotion yet'}</h2>
          <p>{insights?.streakInsight || 'Connect storage and start checking in to generate insights.'}</p>
        </article>
        <article className="note-card">
          <span className="eyebrow">Recent Status</span>
          <h2>{insights?.lastSentiment || 'No entries yet'}</h2>
          <p>The dashboard updates from recent mood entries and is ready for more advanced analytics later.</p>
        </article>
      </section>

      <section className="chart-section">
        <article className="note-card">
          <span className="eyebrow">Mood Chart</span>
          <h2>Emotion trend snapshot</h2>
          {chartData.length ? (
            <div className="chart-list">
              {chartData.map((item) => (
                <div className="chart-row" key={item.emotion}>
                  <span className="chart-label">{item.emotion}</span>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill" style={{ width: item.width }}></div>
                  </div>
                  <span className="chart-value">{item.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No stored chart data yet. Start checking in and the graph will fill up.</p>
          )}
        </article>
      </section>

      <section className="resources-section" id="wellness-lab">
        <div className="section-heading">
          <span className="eyebrow">Wellness Resources</span>
          <h2>Guided support modules</h2>
        </div>

        <div className="resource-grid">
          {resources.featured.map((resource) => (
            <article className="objective-card" key={resource.id}>
              <span className="resource-category">{resource.category}</span>
              <h3>{resource.title}</h3>
              <p>{resource.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rituals-section">
        <article className="note-card">
          <span className="eyebrow">Daily Rituals</span>
          <h2>Tiny habits that keep the system human</h2>
          <div className="ritual-list">
            {resources.dailyRituals.map((ritual) => (
              <div className="ritual-item" key={ritual}>
                <span className="ritual-dot"></span>
                <p>{ritual}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="notes-section">
        <article className="note-card">
          <h2>Project Methodology Coverage</h2>
          <p>
            This version now demonstrates chatbot interaction, sentiment analysis,
            emotional classification, recommendation flow, mood tracking, and wellness support modules.
          </p>
        </article>
        <article className="note-card">
          <h2>Safety and Scope</h2>
          <p>
            This website is a supportive assistant, not a replacement for doctors, therapists, or emergency services.
          </p>
          {resources.urgentSupport.length ? (
            <ul className="urgent-list">
              {resources.urgentSupport.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </article>
      </section>

      <footer className="footer">
        <p>Built as a student AI mental wellness project with chatbot support, sentiment analysis, and mood tracking.</p>
        <p>Dr. Beep says: hydrate, breathe, and stop fighting your dashboard.</p>
      </footer>
    </main>
  );
}

export default App;
