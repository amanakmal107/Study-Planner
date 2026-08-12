import { useState } from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const SUBJECT_COLORS = {
  'Mathematics': '#7c3aed',
  'Physics': '#06b6d4',
  'Chemistry': '#34d399',
  'Biology': '#fbbf24',
  'History': '#fb923c',
  'English': '#ec4899',
  'Front-end': '#facc15',
  'default': '#8b5cf6',
};

const initialSlots = [
  { id: 1, day: 'Mon', hour: 9, subject: 'Mathematics', duration: 2 },
  { id: 2, day: 'Mon', hour: 14, subject: 'Physics', duration: 1 },
  { id: 3, day: 'Tue', hour: 10, subject: 'Chemistry', duration: 2 },
  { id: 4, day: 'Wed', hour: 9, subject: 'Biology', duration: 1 },
  { id: 5, day: 'Wed', hour: 15, subject: 'Mathematics', duration: 2 },
  { id: 6, day: 'Thu', hour: 11, subject: 'History', duration: 1 },
  { id: 7, day: 'Fri', hour: 9, subject: 'English', duration: 2 },
  { id: 8, day: 'Fri', hour: 14, subject: 'Physics', duration: 1 },
  { id: 9, day: 'Sat', hour: 10, subject: 'Mathematics', duration: 3 },
  { id: 10, day: 'Sat', hour: 12, subject: 'Front-end', duration: 2 },
];

export default function CalendarWidget() {
  const [slots, setSlots] = useState(initialSlots);
  const [showAdd, setShowAdd] = useState(false);
  const [newSlot, setNewSlot] = useState({ day: 'Mon', hour: 9, subject: 'Mathematics', duration: 1 });
  const [selected, setSelected] = useState(null);

  const addSlot = () => {
    setSlots((prev) => [...prev, { ...newSlot, id: Date.now() }]);
    setShowAdd(false);
  };

  const deleteSlot = (id) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const getColor = (subject) => SUBJECT_COLORS[subject] || SUBJECT_COLORS.default;

  const getSlotsForCell = (day, hour) =>
    slots.filter((s) => s.day === day && s.hour === hour);

  const totalHours = slots.reduce((a, s) => a + s.duration, 0);
  const uniqueSubjects = [...new Set(slots.map((s) => s.subject))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text-primary)', marginBottom: 4 }}>
            📅 Weekly Schedule
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {slots.length} sessions &bull; {totalHours}h planned this week
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowAdd(!showAdd)}
          id="add-schedule-btn"
        >
          ＋ Add Session
        </button>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {uniqueSubjects.map((sub) => (
          <span key={sub} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 12, color: 'var(--text-secondary)',
            background: `${getColor(sub)}20`,
            border: `1px solid ${getColor(sub)}40`,
            borderRadius: 20, padding: '4px 10px'
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: getColor(sub), display: 'inline-block' }} />
            {sub}
          </span>
        ))}
      </div>

      {/* Add session form */}
      {showAdd && (
        <div className="card fade-in" style={{ padding: 20, border: '1px solid var(--border-medium)' }}>
          <h3 style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 14, display: 'flex', gap: 6 }}>
            ➕ Add New Study Session
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Day</label>
              <select className="input-field" value={newSlot.day} onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Start Time</label>
              <select className="input-field" value={newSlot.hour} onChange={(e) => setNewSlot({ ...newSlot, hour: +e.target.value })}>
                {HOURS.map((h) => <option key={h} value={h}>{h}:00</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Subject</label>
              <select className="input-field" value={newSlot.subject} onChange={(e) => setNewSlot({ ...newSlot, subject: e.target.value })}>
                {Object.keys(SUBJECT_COLORS).filter(k => k !== 'default').map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Duration (hrs)</label>
              <select className="input-field" value={newSlot.duration} onChange={(e) => setNewSlot({ ...newSlot, duration: +e.target.value })}>
                {[1, 2, 3, 4].map((d) => <option key={d} value={d}>{d}h</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={addSlot} id="confirm-add-session-btn">Add Session</button>
            <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Calendar grid */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 640 }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '60px repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
            <div />
            {DAYS.map((d) => (
              <div key={d} style={{
                textAlign: 'center', fontSize: 12, fontWeight: 700,
                color: 'var(--text-secondary)', padding: '8px 0',
                background: 'var(--bg-card)', borderRadius: 8
              }}>{d}</div>
            ))}
          </div>

          {/* Hour rows */}
          {HOURS.map((hour) => (
            <div key={hour} style={{ display: 'grid', gridTemplateColumns: '60px repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
              {/* Time label */}
              <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8 }}>
                {hour}:00
              </div>
              {/* Day cells */}
              {DAYS.map((day) => {
                const cellSlots = getSlotsForCell(day, hour);
                return (
                  <div
                    key={day}
                    style={{
                      minHeight: 44, borderRadius: 8,
                      background: cellSlots.length ? 'transparent' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${cellSlots.length ? 'transparent' : 'rgba(255,255,255,0.04)'}`,
                      display: 'flex', flexDirection: 'column', gap: 3, padding: cellSlots.length ? 0 : 4,
                      cursor: 'default'
                    }}
                  >
                    {cellSlots.map((slot) => (
                      <div
                        key={slot.id}
                        onClick={() => setSelected(selected?.id === slot.id ? null : slot)}
                        style={{
                          background: `${getColor(slot.subject)}20`,
                          border: `1px solid ${getColor(slot.subject)}50`,
                          borderLeft: `3px solid ${getColor(slot.subject)}`,
                          borderRadius: 6,
                          padding: '4px 6px',
                          fontSize: 11,
                          color: getColor(slot.subject),
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          boxShadow: selected?.id === slot.id ? `0 0 12px ${getColor(slot.subject)}40` : 'none',
                        }}
                        title={`${slot.subject} — ${slot.duration}h`}
                      >
                        {slot.subject.length > 8 ? slot.subject.slice(0, 7) + '…' : slot.subject}
                        <span style={{ opacity: 0.7, marginLeft: 3 }}>{slot.duration}h</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected slot detail */}
      {selected && (
        <div className="card fade-in" style={{
          border: `1px solid ${getColor(selected.subject)}40`,
          background: `${getColor(selected.subject)}10`,
          padding: 16
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                {selected.subject}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {selected.day} at {selected.hour}:00 &bull; {selected.duration} hour{selected.duration > 1 ? 's' : ''}
              </div>
            </div>
            <button
              className="btn btn-danger"
              style={{ fontSize: 12, padding: '8px 14px' }}
              onClick={() => deleteSlot(selected.id)}
            >
              🗑️ Delete
            </button>
            <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => setSelected(null)}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
