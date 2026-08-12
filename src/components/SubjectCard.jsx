import { useState } from 'react';

const COLORS = [
  { bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.3)', text: '#a78bfa', icon: '🔬' },
  { bg: 'rgba(6,182,212,0.12)',  border: 'rgba(6,182,212,0.3)',  text: '#22d3ee', icon: '🧮' },
  { bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.3)', text: '#34d399', icon: '📖' },
  { bg: 'rgba(251,191,36,0.12)', border: 'rgba(251,191,36,0.3)', text: '#fbbf24', icon: '🌍' },
  { bg: 'rgba(251,146,60,0.12)', border: 'rgba(251,146,60,0.3)', text: '#fb923c', icon: '💡' },
  { bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.3)', text: '#f472b6', icon: '🎭' },
];

export default function SubjectCard({ subject, index, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(subject.name);
  const color = COLORS[index % COLORS.length];

  const saveEdit = () => {
    if (editName.trim()) onUpdate({ ...subject, name: editName.trim() });
    setEditing(false);
  };

  return (
    <div
      className="card fade-in"
      style={{
        background: color.bg,
        border: `1px solid ${color.border}`,
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        transition: 'all 0.25s ease',
        animationDelay: `${index * 0.05}s`,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${color.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, flexShrink: 0
        }}>
          {color.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {editing ? (
            <input
              autoFocus
              className="input-field"
              style={{ padding: '6px 10px', fontSize: 14, marginBottom: 4 }}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditing(false); }}
              onBlur={saveEdit}
            />
          ) : (
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: 15, fontWeight: 700,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
            }}>{subject.name}</div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <span className="badge" style={{ background: color.bg, color: color.text, border: `1px solid ${color.border}`, fontSize: 10 }}>
              {subject.category}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{subject.hoursPerWeek}h/week</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 13, borderRadius: 8 }}
            onClick={() => setEditing(true)} title="Edit">✏️</button>
          <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 13, borderRadius: 8, color: '#f87171' }}
            onClick={() => onDelete(subject.id)} title="Delete">🗑️</button>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
          <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
          <span style={{ color: color.text, fontWeight: 700 }}>{subject.progress}%</span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{
            width: `${subject.progress}%`,
            background: `linear-gradient(90deg, ${color.border}, ${color.text})`
          }} />
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Sessions', value: subject.sessions },
          { label: 'Hours Done', value: subject.hoursDone },
          { label: 'Difficulty', value: subject.difficulty },
        ].map((s) => (
          <div key={s.label} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: color.text }}>{s.value}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Next topic */}
      {subject.nextTopic && (
        <div style={{
          background: 'rgba(0,0,0,0.2)',
          borderRadius: 8, padding: '8px 12px',
          fontSize: 12, color: 'var(--text-secondary)',
          display: 'flex', alignItems: 'center', gap: 6
        }}>
          <span>📌</span>
          <span><strong style={{ color: 'var(--text-primary)' }}>Next:</strong> {subject.nextTopic}</span>
        </div>
      )}

      {/* Progress buttons */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn"
          style={{
            flex: 1, fontSize: 12, padding: '8px 12px',
            background: color.border, color: color.text,
            border: `1px solid ${color.border}`, borderRadius: 8
          }}
          onClick={() => onUpdate({ ...subject, progress: Math.min(100, subject.progress + 10), sessions: subject.sessions + 1 })}
        >
          +10% Progress
        </button>
        <button
          className="btn btn-ghost"
          style={{ fontSize: 12, padding: '8px 12px', borderRadius: 8 }}
          onClick={() => onUpdate({ ...subject, progress: Math.max(0, subject.progress - 10) })}
        >
          ↩
        </button>
      </div>
    </div>
  );
}
