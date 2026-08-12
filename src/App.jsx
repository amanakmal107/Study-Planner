import { useState, useEffect, useCallback } from 'react';
import './App.css';
import Sidebar from './components/Sidebar.jsx';
import AIChat from './components/AIChat.jsx';
import StudyPlan from './components/StudyPlan.jsx';
import SubjectCard from './components/SubjectCard.jsx';
import CalendarWidget from './components/CalendarWidget.jsx';
import Pomodoro from './components/Pomodoro.jsx';
import ProgressChart from './components/ProgressChart.jsx';

// ── localStorage helpers ─────────────────────────────────────────────────────
function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setStored = useCallback((val) => {
    setValue((prev) => {
      const next = typeof val === 'function' ? val(prev) : val;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);

  return [value, setStored];
}

// ── Default data ─────────────────────────────────────────────────────────────
const DEFAULT_PROFILE = {
  name: '',
  avatar: '🎓',
  dailyGoalHours: 3,
  streak: 0,
  xp: 0,
  level: 1,
  theme: 'dark',
};

const DEFAULT_SUBJECTS = [
  { id: 1, name: 'Mathematics',  category: 'STEM',       progress: 72, sessions: 18, hoursDone: 36, hoursPerWeek: 4, difficulty: '⭐⭐⭐', nextTopic: 'Integration by Parts' },
  { id: 2, name: 'Physics',      category: 'STEM',       progress: 55, sessions: 12, hoursDone: 24, hoursPerWeek: 3, difficulty: '⭐⭐⭐', nextTopic: 'Wave Optics' },
  { id: 3, name: 'Chemistry',    category: 'STEM',       progress: 40, sessions: 8,  hoursDone: 16, hoursPerWeek: 2, difficulty: '⭐⭐',  nextTopic: 'Organic Reactions' },
  { id: 4, name: 'Biology',      category: 'STEM',       progress: 88, sessions: 20, hoursDone: 20, hoursPerWeek: 2, difficulty: '⭐⭐',  nextTopic: 'Cell Division' },
  { id: 5, name: 'History',      category: 'Humanities', progress: 65, sessions: 10, hoursDone: 20, hoursPerWeek: 2, difficulty: '⭐⭐',  nextTopic: 'World War II' },
  { id: 6, name: 'English Lit',  category: 'Languages',  progress: 30, sessions: 6,  hoursDone: 12, hoursPerWeek: 2, difficulty: '⭐',   nextTopic: 'Essay Structure' },
];

const DEFAULT_TASKS = [
  { id: 1, text: 'Complete Physics wave optics notes',  done: false, subject: 'Physics',      priority: 'high',   date: new Date().toLocaleDateString() },
  { id: 2, text: 'Organic chemistry practice problems', done: false, subject: 'Chemistry',    priority: 'medium', date: new Date().toLocaleDateString() },
  { id: 3, text: 'History essay outline',               done: false, subject: 'History',      priority: 'medium', date: new Date().toLocaleDateString() },
];

const DEFAULT_EVENTS = [
  { id: 1, label: 'Mathematics Mock Exam',    date: '', time: '09:00', urgent: true  },
  { id: 2, label: 'Chemistry Lab Report Due', date: '', time: '23:59', urgent: false },
  { id: 3, label: 'Physics Revision Session', date: '', time: '16:00', urgent: false },
];

const QUOTES = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Don t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'It always seems impossible until it\'s done.', author: 'Nelson Mandela' },
  { text: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt' },
];

// ── Onboarding screen ────────────────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', avatar: '🎓', dailyGoalHours: 3 });

  const AVATARS = ['🎓', '🧑‍💻', '👩‍🔬', '🧑‍🎨', '👨‍📚', '🦸', '🧠', '⚡'];

  const next = () => {
    if (step === 0 && !form.name.trim()) return;
    if (step < 2) setStep(s => s + 1);
    else onComplete(form);
  };

  const steps = [
    {
      title: "What's your name?",
      subtitle: "Let's personalise your study experience",
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', maxWidth: 360 }}>
          <input
            autoFocus
            className="input-field"
            style={{ fontSize: 18, textAlign: 'center', padding: '16px 20px' }}
            placeholder="Enter your name..."
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && next()}
            id="onboarding-name-input"
          />
        </div>
      )
    },
    {
      title: 'Choose your avatar',
      subtitle: 'Pick an emoji that represents you',
      content: (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, maxWidth: 320 }}>
          {AVATARS.map(a => (
            <button
              key={a}
              onClick={() => setForm({ ...form, avatar: a })}
              style={{
                fontSize: 36, padding: '16px 0', borderRadius: 16, border: 'none', cursor: 'pointer',
                background: form.avatar === a ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.04)',
                boxShadow: form.avatar === a ? '0 0 0 2px #7c3aed' : 'none',
                transition: 'all 0.15s', transform: form.avatar === a ? 'scale(1.1)' : 'scale(1)'
              }}
            >{a}</button>
          ))}
        </div>
      )
    },
    {
      title: 'Set your daily study goal',
      subtitle: 'How many hours do you aim to study each day?',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', maxWidth: 360, alignItems: 'center' }}>
          <div style={{
            fontSize: 64, fontFamily: 'var(--font-display)', fontWeight: 900,
            color: 'var(--purple-400)', lineHeight: 1
          }}>
            {form.dailyGoalHours}h
          </div>
          <input type="range" min="1" max="10" step="0.5"
            value={form.dailyGoalHours}
            onChange={e => setForm({ ...form, dailyGoalHours: +e.target.value })}
            style={{ width: '100%', accentColor: '#7c3aed', height: 6, cursor: 'pointer', borderRadius: 4 }}
            id="onboarding-hours-slider"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 12, color: 'var(--text-muted)' }}>
            <span>1h (Light)</span><span>5h (Focused)</span><span>10h (Intense)</span>
          </div>
        </div>
      )
    }
  ];

  const s = steps[step];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: 24,
      position: 'relative', overflow: 'hidden'
    }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '30%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '20%', right: '25%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="card fade-in" style={{ maxWidth: 480, width: '100%', padding: '40px 36px', textAlign: 'center', border: '1px solid var(--border-medium)' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 32 }}>
          <div style={{ width: 44, height: 44, background: 'var(--gradient-primary)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: 'var(--shadow-glow)' }}>🧠</div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>StudyAI</span>
        </div>

        {/* Steps indicator */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              height: 4, width: i === step ? 32 : 16, borderRadius: 2,
              background: i <= step ? 'var(--gradient-primary)' : 'rgba(255,255,255,0.1)',
              transition: 'all 0.3s'
            }} />
          ))}
        </div>

        <div style={{ fontSize: 36, marginBottom: 12 }}>{form.avatar}</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--text-primary)', marginBottom: 8 }}>{s.title}</h2>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 28 }}>{s.subtitle}</p>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>{s.content}</div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {step > 0 && (
            <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)} id="onboarding-back-btn">← Back</button>
          )}
          <button className="btn btn-primary" onClick={next}
            style={{ fontSize: 15, padding: '12px 28px' }}
            disabled={step === 0 && !form.name.trim()}
            id="onboarding-next-btn"
          >
            {step < 2 ? 'Continue →' : "🚀 Let's Start!"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Settings page ────────────────────────────────────────────────────────────
function SettingsPage({ profile, onUpdate, onReset }) {
  const [draft, setDraft] = useState({ ...profile });
  const [saved, setSaved] = useState(false);

  const AVATARS = ['🎓', '🧑‍💻', '👩‍🔬', '🧑‍🎨', '👨‍📚', '🦸', '🧠', '⚡', '🌟', '🔥', '💎', '🎯'];

  const save = () => {
    onUpdate(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640 }}>

      {/* Profile section */}
      <div className="card" style={{ padding: 28 }}>
        <div className="section-title" style={{ fontSize: 17, marginBottom: 20 }}>👤 Your Profile</div>

        {/* Avatar picker */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 10 }}>Avatar</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {AVATARS.map(a => (
              <button key={a} onClick={() => setDraft({ ...draft, avatar: a })}
                style={{
                  fontSize: 28, width: 52, height: 52, borderRadius: 14, border: 'none', cursor: 'pointer',
                  background: draft.avatar === a ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.04)',
                  boxShadow: draft.avatar === a ? '0 0 0 2px #7c3aed' : 'none',
                  transition: 'all 0.15s'
                }}>{a}</button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Your Name</label>
          <input className="input-field" value={draft.name}
            onChange={e => setDraft({ ...draft, name: e.target.value })}
            placeholder="Enter your name" id="settings-name-input" />
        </div>
      </div>

      {/* Study preferences */}
      <div className="card" style={{ padding: 28 }}>
        <div className="section-title" style={{ fontSize: 17, marginBottom: 20 }}>⚙️ Study Preferences</div>

        {/* Daily goal */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Daily Study Goal
            </label>
            <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--purple-400)', fontFamily: 'var(--font-display)' }}>
              {draft.dailyGoalHours}h
            </span>
          </div>
          <input type="range" min="0.5" max="12" step="0.5"
            value={draft.dailyGoalHours}
            onChange={e => setDraft({ ...draft, dailyGoalHours: +e.target.value })}
            style={{ width: '100%', accentColor: '#7c3aed', cursor: 'pointer' }}
            id="settings-daily-goal-slider"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            <span>30 min</span><span>6 hours</span><span>12 hours</span>
          </div>
        </div>

        {/* Notification preference */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 10 }}>Study Level</label>
          <div style={{ display: 'flex', gap: 10 }}>
            {[
              { id: 'beginner',      label: 'Beginner',      icon: '🌱', desc: '< 2h/day' },
              { id: 'intermediate',  label: 'Intermediate',  icon: '📚', desc: '2–5h/day' },
              { id: 'advanced',      label: 'Advanced',      icon: '🔥', desc: '5h+/day'  },
            ].map(lv => (
              <button key={lv.id}
                onClick={() => setDraft({ ...draft, studyLevel: lv.id })}
                id={`settings-level-${lv.id}`}
                style={{
                  flex: 1, padding: '14px 10px', borderRadius: 12, border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                  background: draft.studyLevel === lv.id ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${draft.studyLevel === lv.id ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                  color: draft.studyLevel === lv.id ? 'var(--purple-400)' : 'var(--text-muted)',
                  transition: 'all 0.15s', textAlign: 'center'
                }}
              >
                <div style={{ fontSize: 22, marginBottom: 4 }}>{lv.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{lv.label}</div>
                <div style={{ fontSize: 10, opacity: 0.7 }}>{lv.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* XP & Stats */}
      <div className="card" style={{ padding: 28 }}>
        <div className="section-title" style={{ fontSize: 17, marginBottom: 20 }}>🏆 Your Stats</div>
        <div className="grid-3" style={{ gap: 16 }}>
          {[
            { label: 'Total XP', value: profile.xp || 0, icon: '⭐', color: '#fbbf24' },
            { label: 'Level',    value: profile.level || 1, icon: '🎖️', color: '#7c3aed' },
            { label: 'Streak',   value: `${profile.streak || 0} days`, icon: '🔥', color: '#fb923c' },
          ].map(s => (
            <div key={s.label} style={{
              textAlign: 'center', padding: '16px 10px',
              background: `${s.color}10`, border: `1px solid ${s.color}25`, borderRadius: 14
            }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="card" style={{ padding: 24 }}>
        <div className="section-title" style={{ fontSize: 17, marginBottom: 16 }}>💾 Save Changes</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={save} id="settings-save-btn"
            style={{ fontSize: 15, padding: '12px 28px' }}>
            {saved ? '✅ Saved!' : '💾 Save Changes'}
          </button>
          <button className="btn btn-secondary" onClick={() => setDraft({ ...profile })} id="settings-cancel-btn">
            ↩ Discard
          </button>
        </div>

        <div className="divider" />

        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#f87171', marginBottom: 10 }}>⚠️ Danger Zone</div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
            This will clear all your data and start fresh. This action cannot be undone.
          </p>
          <button className="btn btn-danger" onClick={onReset} id="settings-reset-btn"
            style={{ fontSize: 13, padding: '10px 20px' }}>
            🗑️ Reset All Data
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ onNavigate, profile, tasks, setTasks }) {
  const [newTask, setNewTask] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('General');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');

  const todayStr = new Date().toLocaleDateString();
  const todayTasks = tasks.filter(t => !t.date || t.date === todayStr);
  const completedCount = todayTasks.filter(t => t.done).length;
  const completionPct = todayTasks.length ? Math.round((completedCount / todayTasks.length) * 100) : 0;

  const toggleTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(prev => [...prev, {
      id: Date.now(), text: newTask.trim(), done: false,
      subject: newTaskSubject, priority: newTaskPriority,
      date: todayStr
    }]);
    setNewTask('');
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const quote = QUOTES[new Date().getDay() % QUOTES.length];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.08))',
        border: '1px solid var(--border-medium)', borderRadius: 20,
        padding: '28px 32px', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', right: -60, top: -60, width: 200, height: 200, background: 'radial-gradient(circle, rgba(124,58,237,0.2), transparent)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: 80, bottom: -40, width: 120, height: 120, background: 'radial-gradient(circle, rgba(6,182,212,0.15), transparent)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 13, color: 'var(--cyan-400)', fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 20 }}>{profile.avatar}</span>
            {greeting}, <strong>{profile.name || 'Scholar'}</strong>!
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--text-primary)', marginBottom: 10, lineHeight: 1.2 }}>
            Ready to crush today&apos;s goals? 🚀
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 520, lineHeight: 1.7, marginBottom: 20 }}>
            You&apos;ve completed{' '}
            <strong style={{ color: 'var(--emerald-400)' }}>{completedCount} of {todayTasks.length}</strong> tasks today.
            {profile.streak > 0 && (
              <> You&apos;re on a 🔥 <strong style={{ color: 'var(--orange-400)' }}>{profile.streak}-day streak!</strong></>
            )}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('ai-chat')} id="dash-ai-btn">🤖 Ask AI Assistant</button>
            <button className="btn btn-secondary" onClick={() => onNavigate('pomodoro')} id="dash-focus-btn">⏱️ Start Focus Session</button>
            <button className="btn btn-ghost" onClick={() => onNavigate('planner')} id="dash-plan-btn"
              style={{ border: '1px solid var(--border-subtle)' }}>📋 New Study Plan</button>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid-4">
        {[
          { label: 'Study Streak',   value: `${profile.streak || 0} days`, icon: '🔥', color: '#fb923c', change: profile.streak > 0 ? 'Keep going!' : 'Start today!' },
          { label: 'Daily Goal',     value: `${profile.dailyGoalHours}h`,  icon: '⏱️', color: '#7c3aed', change: 'Target hours' },
          { label: 'Tasks Done',     value: `${completedCount}/${todayTasks.length}`, icon: '✅', color: '#34d399', change: `${completionPct}% complete` },
          { label: 'Study XP',       value: (profile.xp || 0).toLocaleString(), icon: '⭐', color: '#fbbf24', change: `Level ${profile.level || 1}` },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: `${s.color}20`, fontSize: 22 }}>{s.icon}</div>
            <div className="stat-info">
              <h3 style={{ color: s.color, fontSize: 22 }}>{s.value}</h3>
              <p>{s.label}</p>
              <div className="stat-change up" style={{ color: s.color, opacity: 0.85 }}>{s.change}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* Task manager */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>
              ✅ Today&apos;s Tasks
              <span className="badge badge-purple" style={{ marginLeft: 8 }}>{todayTasks.length - completedCount} left</span>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>{completionPct}%</span>
          </div>

          <div className="progress-bar-container" style={{ marginBottom: 16 }}>
            <div className="progress-bar-fill" style={{ width: `${completionPct}%` }} />
          </div>

          {/* Add task row */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
            <input
              className="input-field"
              style={{ padding: '9px 14px', flex: '1 1 180px', minWidth: 0 }}
              placeholder="Add a new task..."
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              id="add-task-input"
            />
            <select className="input-field" style={{ padding: '9px 12px', width: 110, flexShrink: 0 }}
              value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value)} id="task-priority-select">
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
            <button className="btn btn-primary" style={{ padding: '9px 16px', borderRadius: 10, flexShrink: 0 }}
              onClick={addTask} id="add-task-btn">＋</button>
          </div>

          {/* Task list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
            {todayTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>📝</div>
                No tasks yet — add one above!
              </div>
            ) : todayTasks.map(task => {
              const pc = task.priority === 'high' ? '#f87171' : task.priority === 'medium' ? '#fbbf24' : '#34d399';
              return (
                <div key={task.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 14px',
                  background: task.done ? 'rgba(52,211,153,0.05)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${task.done ? 'rgba(52,211,153,0.15)' : 'var(--border-subtle)'}`,
                  borderRadius: 10, transition: 'all 0.2s'
                }}>
                  <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)}
                    style={{ accentColor: '#7c3aed', width: 16, height: 16, cursor: 'pointer', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 500,
                      color: task.done ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: task.done ? 'line-through' : 'none',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                    }}>{task.text}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{task.subject}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: pc, flexShrink: 0 }} title={`${task.priority} priority`} />
                    <button onClick={() => deleteTask(task.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, padding: '2px 4px', borderRadius: 4, lineHeight: 1 }}>✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick actions */}
          <div className="card" style={{ padding: 20 }}>
            <div className="section-title">⚡ Quick Actions</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'New Study Plan', icon: '📋', page: 'planner',  color: '#7c3aed' },
                { label: 'Chat with AI',   icon: '🤖', page: 'ai-chat',  color: '#06b6d4' },
                { label: 'Focus Timer',    icon: '⏱️', page: 'pomodoro', color: '#ec4899' },
                { label: 'View Progress',  icon: '📊', page: 'progress', color: '#34d399' },
              ].map(a => (
                <button key={a.label} onClick={() => onNavigate(a.page)} id={`quick-action-${a.page}`}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                    padding: '18px 10px', background: `${a.color}10`,
                    border: `1px solid ${a.color}25`, borderRadius: 14, cursor: 'pointer',
                    transition: 'all 0.2s', fontFamily: 'var(--font-body)'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = `${a.color}20`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = `${a.color}10`; }}
                >
                  <span style={{ fontSize: 24 }}>{a.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: a.color }}>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Motivational quote */}
          <div className="card" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(236,72,153,0.08), rgba(124,58,237,0.12))', border: '1px solid rgba(236,72,153,0.2)' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>✨</div>
            <blockquote style={{ fontSize: 14, color: 'var(--text-primary)', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 10 }}>
              &ldquo;{quote.text}&rdquo;
            </blockquote>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>— {quote.author}</div>
          </div>

          {/* Daily goal progress */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="section-title" style={{ marginBottom: 0 }}>🎯 Daily Goal</div>
              <button className="btn btn-ghost" onClick={() => onNavigate('settings')}
                style={{ fontSize: 11, padding: '4px 10px', border: '1px solid var(--border-subtle)', borderRadius: 8 }}>
                Edit ⚙️
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              <span>Progress today</span>
              <span style={{ color: 'var(--purple-400)', fontWeight: 700 }}>{profile.dailyGoalHours}h target</span>
            </div>
            <div className="progress-bar-container" style={{ height: 10 }}>
              <div className="progress-bar-fill" style={{ width: `${Math.min(100, (completedCount / Math.max(1, todayTasks.length)) * 100)}%` }} />
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, textAlign: 'center' }}>
              Complete your tasks to hit your {profile.dailyGoalHours}h goal!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Subjects page ────────────────────────────────────────────────────────────
function SubjectsPage({ subjects, setSubjects }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', category: 'STEM', hoursPerWeek: 2 });

  const updateSubject = updated => setSubjects(prev => prev.map(s => s.id === updated.id ? updated : s));
  const deleteSubject = id => setSubjects(prev => prev.filter(s => s.id !== id));

  const addSubject = () => {
    if (!newSubject.name.trim()) return;
    setSubjects(prev => [...prev, {
      id: Date.now(), name: newSubject.name.trim(), category: newSubject.category,
      progress: 0, sessions: 0, hoursDone: 0, hoursPerWeek: +newSubject.hoursPerWeek,
      difficulty: '⭐⭐', nextTopic: 'Getting started'
    }]);
    setNewSubject({ name: '', category: 'STEM', hoursPerWeek: 2 });
    setShowAdd(false);
  };

  const avgProgress = subjects.length
    ? Math.round(subjects.reduce((a, s) => a + s.progress, 0) / subjects.length)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--text-primary)', marginBottom: 4 }}>📚 My Subjects</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {subjects.length} subjects &bull; Avg progress: {avgProgress}%
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost"
            onClick={() => { if (window.confirm('Clear all subjects and start fresh?')) setSubjects([]); }}
            style={{ fontSize: 13, border: '1px solid var(--border-subtle)', borderRadius: 10, color: '#f87171' }}
            id="clear-subjects-btn">
            🗑️ Clear All
          </button>
          <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)} id="add-subject-btn">＋ Add Subject</button>
        </div>
      </div>

      {showAdd && (
        <div className="card fade-in" style={{ padding: 20, border: '1px solid var(--border-medium)' }}>
          <div className="section-title">➕ New Subject</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Subject Name *</label>
              <input className="input-field" placeholder="e.g. Mathematics" value={newSubject.name}
                onChange={e => setNewSubject({ ...newSubject, name: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && addSubject()} id="new-subject-name-input" autoFocus />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Category</label>
              <select className="input-field" value={newSubject.category}
                onChange={e => setNewSubject({ ...newSubject, category: e.target.value })} id="new-subject-category-select">
                {['STEM', 'Humanities', 'Languages', 'Arts', 'Business', 'Other'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Target Hours / Week</label>
              <input className="input-field" type="number" min="1" max="40" value={newSubject.hoursPerWeek}
                onChange={e => setNewSubject({ ...newSubject, hoursPerWeek: e.target.value })} id="new-subject-hours-input" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={addSubject} id="confirm-add-subject-btn">Add Subject</button>
            <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {subjects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
          <h3 style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 8 }}>No subjects yet</h3>
          <p style={{ fontSize: 14, marginBottom: 20 }}>Add your first subject to start tracking progress!</p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>＋ Add Your First Subject</button>
        </div>
      ) : (
        <div className="grid-3">
          {subjects.map((subject, i) => (
            <SubjectCard key={subject.id} subject={subject} index={i}
              onUpdate={updateSubject} onDelete={deleteSubject} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Page title map ───────────────────────────────────────────────────────────
const PAGE_TITLES = {
  dashboard: { title: 'Dashboard',    subtitle: 'Overview of your study journey' },
  'ai-chat': { title: 'AI Assistant', subtitle: 'Chat with your personal study AI' },
  planner:   { title: 'Study Planner',subtitle: 'Generate personalised study plans' },
  subjects:  { title: 'My Subjects',  subtitle: 'Manage and track your subjects' },
  calendar:  { title: 'Calendar',     subtitle: 'Your weekly study schedule' },
  pomodoro:  { title: 'Focus Timer',  subtitle: 'Pomodoro & deep work sessions' },
  progress:  { title: 'Progress',     subtitle: 'Track your learning journey' },
  settings:  { title: 'Settings',     subtitle: 'Customise your study experience' },
};

// ── App root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [profile, setProfile]   = useLocalStorage('studyai_profile',  DEFAULT_PROFILE);
  const [subjects, setSubjects] = useLocalStorage('studyai_subjects', DEFAULT_SUBJECTS);
  const [tasks, setTasks]       = useLocalStorage('studyai_tasks',    DEFAULT_TASKS);
  const [page, setPage]         = useState('dashboard');

  // Show onboarding if no name set
  const needsOnboarding = !profile.name;

  const handleOnboardingComplete = (form) => {
    setProfile(prev => ({ ...prev, name: form.name, avatar: form.avatar, dailyGoalHours: form.dailyGoalHours }));
  };

  const handleProfileUpdate = (updated) => {
    setProfile(prev => ({ ...prev, ...updated }));
  };

  const handleReset = () => {
    if (window.confirm('⚠️ This will delete ALL your data. Are you sure?')) {
      localStorage.removeItem('studyai_profile');
      localStorage.removeItem('studyai_subjects');
      localStorage.removeItem('studyai_tasks');
      window.location.reload();
    }
  };

  if (needsOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const info = PAGE_TITLES[page] || PAGE_TITLES.dashboard;

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={setPage} profile={profile} tasks={tasks} setTasks={setTasks} />;
      case 'ai-chat':   return <AIChat />;
      case 'planner':   return <StudyPlan />;
      case 'subjects':  return <SubjectsPage subjects={subjects} setSubjects={setSubjects} />;
      case 'calendar':  return <CalendarWidget />;
      case 'pomodoro':  return <Pomodoro />;
      case 'progress':  return <ProgressChart />;
      case 'settings':  return <SettingsPage profile={profile} onUpdate={handleProfileUpdate} onReset={handleReset} />;
      default:          return <Dashboard onNavigate={setPage} profile={profile} tasks={tasks} setTasks={setTasks} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar active={page} onNavigate={setPage} profile={profile} />
      <main className="main-content">
        <div className="page-container">
          <div className="page-header">
            <h1 className="page-title">{info.title}</h1>
            <p className="page-subtitle">{info.subtitle}</p>
          </div>
          <div key={page} className="fade-in">
            {renderPage()}
          </div>
        </div>
      </main>
    </div>
  );
}
