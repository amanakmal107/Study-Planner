import { useState, useEffect, useRef, useCallback } from 'react';

const MODES = [
  { id: 'focus',      label: 'Focus',       duration: 25 * 60, color: '#7c3aed', emoji: '🎯' },
  { id: 'short',      label: 'Short Break', duration: 5 * 60,  color: '#059669', emoji: '☕' },
  { id: 'long',       label: 'Long Break',  duration: 15 * 60, color: '#06b6d4', emoji: '🌿' },
  { id: 'deep',       label: 'Deep Work',   duration: 50 * 60, color: '#ec4899', emoji: '🔥' },
];

const pad = (n) => String(n).padStart(2, '0');

export default function Pomodoro() {
  const [modeIndex, setModeIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MODES[0].duration);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [totalFocused, setTotalFocused] = useState(0); // minutes
  const [sessions, setSessions] = useState([]);
  const [task, setTask] = useState('');
  const intervalRef = useRef(null);

  const mode = MODES[modeIndex];
  const progress = 1 - timeLeft / mode.duration;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    setTimeLeft(mode.duration);
  }, [stop, mode.duration]);

  const switchMode = (idx) => {
    stop();
    setModeIndex(idx);
    setTimeLeft(MODES[idx].duration);
  };

  const start = () => {
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          if (mode.id === 'focus' || mode.id === 'deep') {
            const focusedMin = Math.round(mode.duration / 60);
            setCompleted((c) => c + 1);
            setTotalFocused((t) => t + focusedMin);
            setSessions((s) => [{
              id: Date.now(),
              mode: mode.label,
              duration: focusedMin,
              task: task || 'General Study',
              time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            }, ...s.slice(0, 9)]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  // SVG circle props
  const R = 100;
  const CIRC = 2 * Math.PI * R;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>

      {/* Main timer */}
      <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        {/* Mode tabs */}
        <div style={{
          display: 'flex', gap: 8, background: 'rgba(255,255,255,0.03)',
          borderRadius: 12, padding: 4, border: '1px solid var(--border-subtle)'
        }}>
          {MODES.map((m, i) => (
            <button
              key={m.id}
              onClick={() => switchMode(i)}
              id={`mode-${m.id}`}
              style={{
                padding: '8px 16px', borderRadius: 8, border: 'none',
                cursor: 'pointer', fontSize: 13, fontWeight: 600,
                fontFamily: 'var(--font-body)',
                transition: 'all 0.2s',
                background: modeIndex === i ? m.color : 'transparent',
                color: modeIndex === i ? 'white' : 'var(--text-muted)',
                boxShadow: modeIndex === i ? `0 4px 15px ${m.color}50` : 'none',
              }}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>

        {/* Current task input */}
        <input
          className="input-field"
          placeholder="What are you working on? (optional)"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          style={{ width: '100%', maxWidth: 340, textAlign: 'center', borderRadius: 12 }}
          id="pomodoro-task-input"
        />

        {/* Circular timer */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="260" height="260" style={{ transform: 'rotate(-90deg)' }}>
            {/* Track */}
            <circle cx="130" cy="130" r={R}
              fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
            {/* Progress arc */}
            <circle cx="130" cy="130" r={R}
              fill="none"
              stroke={mode.color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 0.5s ease', filter: `drop-shadow(0 0 12px ${mode.color})` }}
            />
          </svg>

          {/* Center content */}
          <div style={{
            position: 'absolute',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4
          }}>
            <span style={{ fontSize: 14 }}>{mode.emoji}</span>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: 52, fontWeight: 800,
              color: 'var(--text-primary)',
              lineHeight: 1, letterSpacing: -2
            }}>
              {pad(mins)}:{pad(secs)}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>
              {mode.label}
            </div>
            {running && (
              <div style={{
                fontSize: 11, color: mode.color, fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 4
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: mode.color, display: 'inline-block',
                  animation: 'pulse-glow 1.5s infinite'
                }} />
                LIVE
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button
            className="btn btn-ghost"
            onClick={reset}
            style={{ width: 48, height: 48, borderRadius: '50%', padding: 0, fontSize: 18, border: '1px solid var(--border-subtle)' }}
            id="pomodoro-reset-btn"
            title="Reset"
          >↺</button>

          <button
            onClick={running ? stop : start}
            id={running ? 'pomodoro-pause-btn' : 'pomodoro-start-btn'}
            style={{
              width: 72, height: 72, borderRadius: '50%', border: 'none',
              background: running
                ? 'rgba(239,68,68,0.2)'
                : `linear-gradient(135deg, ${mode.color}, ${mode.color}aa)`,
              color: running ? '#f87171' : 'white',
              fontSize: 28, cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: running
                ? '0 4px 20px rgba(239,68,68,0.3)'
                : `0 6px 25px ${mode.color}60`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            {running ? '⏸' : '▶'}
          </button>

          <button
            className="btn btn-ghost"
            onClick={() => switchMode((modeIndex + 1) % MODES.length)}
            style={{ width: 48, height: 48, borderRadius: '50%', padding: 0, fontSize: 18, border: '1px solid var(--border-subtle)' }}
            id="pomodoro-skip-btn"
            title="Skip to next mode"
          >⏭</button>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 24, borderTop: '1px solid var(--border-subtle)', paddingTop: 20, width: '100%', justifyContent: 'center' }}>
          {[
            { label: 'Sessions Today', value: completed, icon: '🍅' },
            { label: 'Minutes Focused', value: totalFocused, icon: '⏱️' },
            { label: 'Daily Goal', value: `${Math.min(100, Math.round(completed / 8 * 100))}%`, icon: '🎯' },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 10, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: mode.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Session log */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, display: 'flex', gap: 8 }}>
          🗒️ Session Log
        </div>

        {/* Daily goal bar */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
            <span>Daily Goal (8 sessions)</span>
            <span style={{ color: mode.color }}>{completed}/8</span>
          </div>
          <div className="progress-bar-container" style={{ height: 6 }}>
            <div className="progress-bar-fill" style={{
              width: `${Math.min(100, completed / 8 * 100)}%`,
              background: `linear-gradient(90deg, ${mode.color}80, ${mode.color})`
            }} />
          </div>
        </div>

        {sessions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🍅</div>
            Complete a session to see your log!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sessions.map((s) => (
              <div key={s.id} style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 10, padding: '10px 14px',
                display: 'flex', alignItems: 'center', gap: 10,
                animation: 'fadeIn 0.3s ease'
              }}>
                <span style={{ fontSize: 18 }}>✅</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {s.task}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {s.mode} &bull; {s.duration}min &bull; {s.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tips */}
        <div style={{
          marginTop: 20, padding: '12px 14px',
          background: `${mode.color}10`,
          border: `1px solid ${mode.color}30`,
          borderRadius: 10, fontSize: 12,
          color: 'var(--text-secondary)'
        }}>
          <strong style={{ color: mode.color }}>💡 Tip:</strong>{' '}
          {mode.id === 'focus' || mode.id === 'deep'
            ? 'During focus sessions, silence notifications and keep water nearby!'
            : 'Stand up, stretch, and rest your eyes during breaks!'}
        </div>
      </div>

      {/* Mobile: stack vertically */}
      <style>{`
        @media (max-width: 900px) {
          .pomodoro-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
