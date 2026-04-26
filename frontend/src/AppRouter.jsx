import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext.jsx';
import './App.css';

const objectiveCards = [
  { title: 'AI Chatbot Support', text: 'A private space for emotional check-ins.' },
  { title: 'NLP Understanding', text: 'Messages are interpreted for emotional context.' },
  { title: 'Sentiment Detection', text: 'Positive, negative, and neutral patterns are tracked.' },
  { title: 'Personalized Suggestions', text: 'Dr. Beep suggests small next steps from the detected mood.' },
];

const quickPrompts = [
  'I feel stressed about exams and deadlines.',
  'How can I calm my anxiety?',
  'Give me a breathing exercise.',
  'I have no motivation to start studying.',
  'I am feeling lonely and low today.',
  'I am doing okay, just tired and mentally drained.',
  'I finally feel calm and a bit more hopeful.',
];

const featureList = [
  'Emotion-aware replies',
  'Mood history',
  'Wellness resources',
  'Safety-aware support',
];

function Shell({ children }) {
  const { profileName, sessionId } = useAppContext();
  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">Dr. Beep HQ</span>
          <h3>Smart Mental Health Companion</h3>
          <p className="session-meta">User: {profileName} | Active session: {sessionId}</p>
        </div>
        <nav className="topnav">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/about">About Project</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/chat">Chat</NavLink>
          <NavLink to="/sessions">Sessions</NavLink>
          <NavLink to="/wellness">Wellness</NavLink>
        </nav>
      </header>
      {children}
      <footer className="footer">
        <p>Smart Mental Health Companion | AI support, sentiment analysis, and mood tracking.</p>
      </footer>
    </main>
  );
}

function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Smart Mental Health Companion</span>
          <h1>Talk, reflect, and track your mood with Dr. Beep.</h1>
          <p className="lead">
            A calm companion for emotional check-ins, supportive replies, and session-wise mood insights.
          </p>
          <div className="hero-badges">
            <span className="mini-badge">AI Chatbot</span>
            <span className="mini-badge">Mood Tracking</span>
            <span className="mini-badge">Multi-Page Flow</span>
          </div>
        </div>
        <aside className="hero-panel">
          <p className="panel-label">Current system scope</p>
          <ul className="focus-list">{featureList.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        </aside>
      </section>

      <section className="home-cta-section">
        <article className="note-card formal-cta-card">
          <span className="eyebrow">Project Overview</span>
          <h2>Project details</h2>
          <p>
            View objectives, methodology, and implementation coverage for submission.
          </p>
          <div className="hero-actions">
            <NavLink to="/about" className="primary-link">Open About Project</NavLink>
          </div>
        </article>
      </section>
    </>
  );
}

function AboutPage() {
  return (
    <>
      <section className="hero-section">
        <article className="hero-copy">
          <span className="eyebrow">About Project</span>
          <h1>Smart Mental Health Companion</h1>
          <p className="lead">
            An AI-assisted wellness platform for emotional expression, sentiment analysis, and personalized guidance.
          </p>
        </article>
        <article className="hero-panel">
          <p className="panel-label">System Highlights</p>
          <ul className="focus-list">
            <li>Chatbot-based support for everyday emotional check-ins</li>
            <li>NLP and emotion analysis for understanding user messages</li>
            <li>Mood tracking with session-wise history and dashboard insights</li>
            <li>Wellness suggestions and safety-aware support flow</li>
          </ul>
        </article>
      </section>

      <section className="notes-section">
        <article className="note-card">
          <span className="eyebrow">Problem Statement</span>
          <h2>Need</h2>
          <p>
            Many students and professionals face stress, anxiety, and loneliness but hesitate to seek support.
            This project offers a private first step for reflection and emotional awareness.
          </p>
        </article>
        <article className="note-card">
          <span className="eyebrow">Methodology</span>
          <h2>Approach</h2>
          <p>
            React powers the interface, Express handles APIs, MongoDB stores sessions, and Python analyzes emotion.
            Gemini can provide online replies when available.
          </p>
        </article>
      </section>

      <section className="about-objectives-section">
        <div className="section-heading">
          <span className="eyebrow">Project Objectives</span>
          <h2>Core objectives</h2>
          <p>Mapped directly to the synopsis requirements.</p>
        </div>
        <div className="objectives-drawer">
          {objectiveCards.map((card) => (
            <article className="objective-card objective-drawer-card" key={card.title}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function DashboardPage() {
  const { stats, refreshDashboard, refreshStamp, insights, chartData, history, sessionId } = useAppContext();
  const latestEntry = history[0];
  const sentimentTone =
    insights?.lastSentiment === 'positive'
      ? 'Steadier than usual'
      : insights?.lastSentiment === 'negative'
        ? 'Needs extra care'
        : 'Mixed but manageable';
  return (
    <>
      <section className="dashboard-header">
        <div className="section-heading">
          <span className="eyebrow">Dashboard</span>
          <h2>Live mood overview</h2>
          <p>Session mood, sentiment, and recent check-ins.</p>
        </div>
        <div className="dashboard-tools">
          <button type="button" className="secondary-button" onClick={refreshDashboard}>Refresh Dashboard</button>
          <span className="refresh-stamp">Last sync: {refreshStamp || 'Not synced yet'}</span>
        </div>
      </section>

      <section className="dashboard-hero">
        <article className="pulse-card">
          <span className="eyebrow">Session Pulse</span>
          <h2>{insights?.dominantEmotion || 'No dominant emotion yet'}</h2>
          <p>{insights?.streakInsight || 'Start checking in to build a session story.'}</p>
          <div className="pulse-meta">
            <span className={`tag ${insights?.lastSentiment || 'neutral'}`}>{insights?.lastSentiment || 'neutral'}</span>
            <span className="mini-badge">{sentimentTone}</span>
            <span className="mini-badge">Session: {sessionId}</span>
          </div>
        </article>

        <article className="spotlight-card">
          <span className="eyebrow">Latest Check-In</span>
          <h3>{latestEntry?.emotion || 'No recent mood yet'}</h3>
          <p>{latestEntry?.message || 'Your latest mood entry will appear here once you chat with Dr. Beep.'}</p>
          {latestEntry ? (
            <div className="spotlight-footer">
              <span className={`tag ${latestEntry.sentiment}`}>{latestEntry.sentiment}</span>
              <span className={`risk-chip ${latestEntry.riskLevel}`}>{latestEntry.riskLevel}</span>
            </div>
          ) : null}
        </article>
      </section>

      <section className="stats-section">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span className="stat-label">{stat.label}</span>
            <strong>{stat.value}</strong>
            <p className="stat-copy">
              {stat.label === 'Check-ins'
                ? 'Total entries analyzed in this session'
                : stat.label === 'Positive'
                  ? 'Moments where the session leaned brighter'
                  : stat.label === 'Negative'
                    ? 'Heavier emotional signals recently'
                    : 'Entries that felt emotionally balanced'}
            </p>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="note-card">
          <span className="eyebrow">Sentiment Balance</span>
          <h2>Recent emotional mix</h2>
          <div className="sentiment-meter">
            <div className="sentiment-fill positive" style={{ width: `${((insights?.sentimentBalance?.positive || 0) / Math.max(insights?.totalCheckIns || 1, 1)) * 100}%` }}></div>
            <div className="sentiment-fill neutral" style={{ width: `${((insights?.sentimentBalance?.neutral || 0) / Math.max(insights?.totalCheckIns || 1, 1)) * 100}%` }}></div>
            <div className="sentiment-fill negative" style={{ width: `${((insights?.sentimentBalance?.negative || 0) / Math.max(insights?.totalCheckIns || 1, 1)) * 100}%` }}></div>
          </div>
          <div className="sentiment-legend">
            <span>Positive: {insights?.sentimentBalance?.positive || 0}</span>
            <span>Neutral: {insights?.sentimentBalance?.neutral || 0}</span>
            <span>Negative: {insights?.sentimentBalance?.negative || 0}</span>
          </div>
        </article>

        <article className="note-card">
          <span className="eyebrow">Recent Check-Ins</span>
          <h2>What Dr. Beep saw lately</h2>
          <div className="mini-history">
            {history.length ? (
              history.slice(0, 4).map((entry) => (
                <div className="mini-history-row" key={entry._id}>
                  <span className={`tag ${entry.sentiment}`}>{entry.emotion}</span>
                  <p>{entry.message}</p>
                </div>
              ))
            ) : (
              <p>No history yet for this session.</p>
            )}
          </div>
        </article>
      </section>

      <section className="insights-section">
        <article className="note-card">
          <span className="eyebrow">Recent Status</span>
          <h2>{insights?.lastSentiment || 'No entries yet'}</h2>
          <p>The dashboard updates from recent mood entries and shows how the current session is trending.</p>
        </article>
        <article className="note-card">
          <span className="eyebrow">Suggested Interpretation</span>
          <h2>{sentimentTone}</h2>
          <p>
            {insights?.lastSentiment === 'negative'
              ? 'This session looks emotionally heavy right now, so short supportive interventions may help most.'
              : insights?.lastSentiment === 'positive'
                ? 'The current session has positive momentum. This is a good time to reinforce helpful habits.'
                : 'This session is not sharply positive or negative. Gentle reflection may reveal what is underneath.'}
          </p>
        </article>
      </section>

      <section className="chart-section dashboard-chart-shell">
        <article className="note-card">
          <span className="eyebrow">Mood Chart</span>
          <h2>Emotion trend snapshot</h2>
          {chartData.length ? (
            <div className="chart-list">
              {chartData.map((item) => (
                <div className="chart-row" key={item.emotion}>
                  <span className="chart-label">{item.emotion}</span>
                  <div className="chart-bar-track"><div className="chart-bar-fill" style={{ width: item.width }}></div></div>
                  <span className="chart-value">{item.count}</span>
                </div>
              ))}
            </div>
          ) : <p>No stored chart data yet. Start checking in and the graph will fill up.</p>}
        </article>
      </section>
    </>
  );
}

function ChatPage() {
  const {
    BOT_NAME,
    message,
    setMessage,
    conversation,
    handleSubmit,
    status,
    error,
    analysis,
    startFreshChat,
    clearCurrentSession,
  } = useAppContext();
  return (
    <section className="workspace-section">
      <div className="chat-panel">
        <div className="section-heading">
          <span className="eyebrow">Chatbot</span>
          <h2>Talk to {BOT_NAME}</h2>
          <p>Ask a question or describe how you feel.</p>
        </div>
        <div className="chat-actions">
          <button type="button" className="secondary-button" onClick={startFreshChat}>
            New Chat Session
          </button>
          <button type="button" className="secondary-button danger-button" onClick={clearCurrentSession}>
            Clear Previous Chat
          </button>
        </div>
        <div className="prompt-row">
          {quickPrompts.map((prompt) => (
            <button type="button" className="prompt-chip" key={prompt} onClick={() => setMessage(prompt)}>{prompt}</button>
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
          <label htmlFor="message" className="input-label">Message Dr. Beep</label>
          <textarea id="message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Example: I feel anxious and overwhelmed because I have too much work pending." rows="5" />
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Analyzing...' : 'Send message'}</button>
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
              {analysis.riskLevel === 'high' ? <div className="alert-banner">High-risk language detected. Please seek immediate human support.</div> : null}
              {analysis.repeatedPattern ? <div className="soft-banner">Dr. Beep spotted a repeating emotion pattern in your recent check-ins.</div> : null}
              <div className="analysis-topline">
                <span className={`tag ${analysis.sentiment}`}>{analysis.sentiment}</span>
                <span className="emotion-pill">Primary: {analysis.emotion}</span>
                {analysis.secondaryEmotion ? <span className="emotion-pill">Secondary: {analysis.secondaryEmotion}</span> : null}
              </div>
              <div className="analysis-source-row">
                <span className="source-chip">Emotion analysis: {analysis.analysisSource || 'local'}</span>
                <span className="source-chip">Reply engine: {analysis.replySource || 'local'}</span>
                {analysis.modelUsed ? <span className="source-chip">Model: {analysis.modelUsed}</span> : null}
              </div>
              <p className="reply">{analysis.reply}</p>
              <div className="stacked-copy">
                <div><h3>Suggested support</h3><p>{analysis.suggestion}</p></div>
                <div><h3>Follow-up prompt</h3><p>{analysis.nextPrompt}</p></div>
                <div><h3>Risk level</h3><p>{analysis.riskLevel}</p></div>
              </div>
            </>
          ) : <p>Your latest analysis will appear here.</p>}
        </div>
      </div>
    </section>
  );
}

function SessionsPage() {
  const {
    profileName, profileDraft, setProfileDraft, sessionId, sessionDraft, setSessionDraft,
    sessions, saveProfile, loadSelectedSession, loadNamedSession, startFreshChat, clearCurrentSession,
  } = useAppContext();
  const profileChanged = profileDraft.trim() !== profileName;
  const sessionChanged = sessionDraft.trim() !== sessionId;
  return (
    <>
      <section className="profile-section">
        <article className="note-card profile-manager-card">
          <div>
            <span className="eyebrow">Profile</span>
            <h2>Hello, {profileDraft.trim() || profileName}</h2>
            <p>Manage your display name and choose which session is active.</p>
          </div>
          <div className="profile-controls">
            <label className="field-group">
              <span>Name</span>
              <input type="text" value={profileDraft} onChange={(event) => setProfileDraft(event.target.value)} placeholder="Enter your name" />
            </label>
            <label className="field-group">
              <span>Session name</span>
              <input type="text" value={sessionDraft} onChange={(event) => setSessionDraft(event.target.value)} placeholder="Example: exam-week" />
            </label>
            <button type="button" className="primary-action-button" onClick={saveProfile}>
              {profileChanged ? 'Save Name' : 'Name Saved'}
            </button>
            <button type="button" className="secondary-button" onClick={loadSelectedSession}>
              {sessionChanged ? 'Load Session' : 'Session Active'}
            </button>
            <button type="button" className="secondary-button" onClick={startFreshChat}>New Session</button>
            <button type="button" className="secondary-button danger-button" onClick={clearCurrentSession}>Clear Chat</button>
          </div>
          <div className="active-session-strip">
            <span>Active user: {profileName}</span>
            <span>Active session: {sessionId}</span>
          </div>
        </article>
      </section>

      <section className="sessions-grid">
        {sessions.length ? sessions.map((session) => (
          <article className="session-card" key={session.sessionId}>
            <span className="eyebrow">Saved Session</span>
            <h3>{session.sessionId}</h3>
            <p className="session-meta">Emotion: {session.lastEmotion} | Messages: {session.totalEntries}</p>
            <p>{session.lastMessage}</p>
            <button type="button" className="secondary-button" onClick={() => loadNamedSession(session.sessionId)}>Open This Session</button>
          </article>
        )) : (
          <article className="note-card">
            <h2>No old sessions yet</h2>
            <p>Start a few chats and they will appear here automatically.</p>
          </article>
        )}
      </section>
    </>
  );
}

function WellnessPage() {
  const { resources } = useAppContext();
  return (
    <>
      <section className="resources-section">
        <div className="section-heading">
          <span className="eyebrow">Wellness Resources</span>
          <h2>Support modules</h2>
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
          <h2>Daily rituals</h2>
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
          <h2>Methodology Coverage</h2>
          <p>Chatbot, sentiment analysis, recommendations, mood history, and wellness resources.</p>
        </article>
        <article className="note-card">
          <h2>Safety and Scope</h2>
          <p>This assistant supports reflection. It does not replace licensed care.</p>
          {resources.urgentSupport.length ? <ul className="urgent-list">{resources.urgentSupport.map((item) => <li key={item}>{item}</li>)}</ul> : null}
        </article>
      </section>
    </>
  );
}

function AppRoutes() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/wellness" element={<WellnessPage />} />
      </Routes>
    </Shell>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
