// ProgressChart.jsx — Visual progress tracking with bar charts and weekly heatmap

const WEEKLY_DATA = [
  { day: 'Mon', hours: 3.5, target: 3 },
  { day: 'Tue', hours: 2.0, target: 3 },
  { day: 'Wed', hours: 4.5, target: 3 },
  { day: 'Thu', hours: 1.5, target: 3 },
  { day: 'Fri', hours: 5.0, target: 3 },
  { day: 'Sat', hours: 3.0, target: 3 },
  { day: 'Sun', hours: 0.5, target: 3 },
];

const SUBJECT_HOURS = [
  { subject: 'Mathematics', hours: 12, color: '#7c3aed', emoji: '🧮' },
  { subject: 'Physics',     hours: 8,  color: '#06b6d4', emoji: '⚡' },
  { subject: 'Chemistry',   hours: 6,  color: '#34d399', emoji: '🔬' },
  { subject: 'Biology',     hours: 5,  color: '#fbbf24', emoji: '🧬' },
  { subject: 'History',     hours: 4,  color: '#fb923c', emoji: '📜' },
  { subject: 'English',     hours: 3,  color: '#ec4899', emoji: '📖' },
];

const HEATMAP_DATA = (() => {
  const data = [];
  for (let week = 0; week < 12; week++) {
    for (let day = 0; day < 7; day++) {
      data.push({ week, day, value: Math.random() > 0.25 ? Math.floor(Math.random() * 5) : 0 });
    }
  }
  return data;
})();

const heatColor = (value) => {
  if (value === 0) return 'rgba(255,255,255,0.04)';
  if (value === 1) return 'rgba(124,58,237,0.2)';
  if (value === 2) return 'rgba(124,58,237,0.4)';
  if (value === 3) return 'rgba(124,58,237,0.6)';
  return 'rgba(124,58,237,0.9)';
};

const maxHours = Math.max(...WEEKLY_DATA.map((d) => d.hours));
const maxSubjectHours = Math.max(...SUBJECT_HOURS.map((s) => s.hours));

export default function ProgressChart() {
  const totalHours = SUBJECT_HOURS.reduce((a, s) => a + s.hours, 0);
  const avgDaily = (WEEKLY_DATA.reduce((a, d) => a + d.hours, 0) / 7).toFixed(1);
  const streak = 5;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Top stat cards */}
      <div className="grid-4">
        {[
          { label: 'Total Hours',    value: `${totalHours}h`,  icon: '⏱️', color: '#7c3aed', change: '+4.2h', up: true },
          { label: 'Daily Average',  value: `${avgDaily}h`,    icon: '📊', color: '#06b6d4', change: '+0.5h', up: true },
          { label: 'Day Streak',     value: `${streak} days`,  icon: '🔥', color: '#fb923c', change: '+1 day', up: true },
          { label: 'Topics Covered', value: '28',              icon: '✅', color: '#34d399', change: '+6 this week', up: true },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: `${s.color}20` }}>
              {s.icon}
            </div>
            <div className="stat-info">
              <h3 style={{ color: s.color }}>{s.value}</h3>
              <p>{s.label}</p>
              <div className={`stat-change ${s.up ? 'up' : 'down'}`}>
                {s.up ? '↑' : '↓'} {s.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24 }}>

        {/* Weekly Bar Chart */}
        <div className="card" style={{ padding: 24 }}>
          <div className="section-title">📅 This Week — Daily Study Hours</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 160, marginBottom: 10 }}>
            {WEEKLY_DATA.map((d) => {
              const pct = (d.hours / maxHours) * 100;
              const exceeded = d.hours >= d.target;
              return (
                <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: 10, color: exceeded ? '#34d399' : 'var(--text-muted)', fontWeight: 700 }}>
                    {d.hours}h
                  </span>
                  <div
                    style={{
                      width: '100%', borderRadius: '6px 6px 0 0',
                      height: `${pct}%`,
                      background: exceeded
                        ? 'linear-gradient(180deg, #34d399, #059669)'
                        : 'linear-gradient(180deg, #7c3aed, #5b21b6)',
                      minHeight: 4,
                      transition: 'height 0.6s cubic-bezier(0.4,0,0.2,1)',
                      boxShadow: exceeded ? '0 0 12px rgba(52,211,153,0.4)' : '0 0 12px rgba(124,58,237,0.3)',
                      position: 'relative',
                    }}
                  />
                  {/* Target line marker */}
                  <div style={{ width: '100%', borderTop: '1px dashed rgba(255,255,255,0.15)', marginTop: -Math.round((d.target / maxHours) * 100) + '%' }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {WEEKLY_DATA.map((d) => (
              <div key={d.day} style={{ flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                {d.day}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: 'linear-gradient(#34d399,#059669)' }} />
              Goal met
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: 'linear-gradient(#7c3aed,#5b21b6)' }} />
              Below goal (3h target)
            </div>
          </div>
        </div>

        {/* Subject breakdown */}
        <div className="card" style={{ padding: 24 }}>
          <div className="section-title">📚 Time Per Subject</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {SUBJECT_HOURS.map((s) => (
              <div key={s.subject}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{s.emoji}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{s.subject}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{Math.round(s.hours / totalHours * 100)}%</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.hours}h</span>
                  </div>
                </div>
                <div className="progress-bar-container" style={{ height: 6 }}>
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${(s.hours / maxSubjectHours) * 100}%`,
                      background: `linear-gradient(90deg, ${s.color}80, ${s.color})`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Heatmap */}
      <div className="card" style={{ padding: 24 }}>
        <div className="section-title">🗓️ 3-Month Study Activity</div>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
            {Array.from({ length: 12 }, (_, week) => (
              <div key={week} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {Array.from({ length: 7 }, (_, day) => {
                  const cell = HEATMAP_DATA.find((d) => d.week === week && d.day === day);
                  return (
                    <div
                      key={day}
                      title={`${cell?.value || 0}h studied`}
                      style={{
                        width: 18, height: 18, borderRadius: 4,
                        background: heatColor(cell?.value || 0),
                        cursor: 'default',
                        transition: 'transform 0.1s',
                      }}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.3)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, fontSize: 11, color: 'var(--text-muted)' }}>
          <span>Less</span>
          {[0,1,2,3,4].map((v) => (
            <div key={v} style={{ width: 14, height: 14, borderRadius: 3, background: heatColor(v) }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
