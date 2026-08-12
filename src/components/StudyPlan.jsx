import { useState } from 'react';

const CATEGORIES = ['STEM', 'Humanities', 'Languages', 'Arts', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export default function StudyPlan() {
  // ── Form state ────────────────────────────────────────────────────────────
  const [form, setForm] = useState({
    subjects: '',
    examDate: '',
    dailyHours: '2',
    difficulty: 'Medium',
    goal: '',
    priorities: '',
    studyStyle: 'balanced',
  });
  const [generated, setGenerated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeDay, setActiveDay] = useState(null);

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const generatePlan = async () => {
    if (!form.subjects.trim()) return;
    setLoading(true);
    // Simulate AI generation delay
    await new Promise((r) => setTimeout(r, 1500));

    const subjectList = form.subjects.split(',').map((s) => s.trim()).filter(Boolean);
    const days = form.examDate
      ? Math.max(1, Math.round((new Date(form.examDate) - new Date()) / (1000 * 60 * 60 * 24)))
      : 14;

    const colors = ['#7c3aed', '#06b6d4', '#34d399', '#fbbf24', '#fb923c', '#ec4899'];

    // Build a week plan
    const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const plan = WEEK_DAYS.map((dayName, idx) => {
      const isSunday = idx === 6;
      const isHeavy = form.studyStyle === 'intense';
      const hoursNum = isSunday ? 1 : +form.dailyHours;

      const sessions = [];
      if (!isSunday || isHeavy) {
        subjectList.forEach((sub, si) => {
          if (si < (isSunday ? 1 : 3)) {
            sessions.push({
              subject: sub,
              color: colors[si % colors.length],
              type: idx % 3 === 0 ? 'Theory & Notes' : idx % 3 === 1 ? 'Practice Problems' : 'Flashcards & Review',
              duration: hoursNum <= 2 ? '1h' : si === 0 ? '1h 30m' : '45m',
            });
          }
        });
      }

      return {
        day: dayName,
        shortDay: dayName.slice(0, 3),
        sessions,
        totalHours: isSunday ? 1 : hoursNum,
        isRest: isSunday && !isHeavy,
      };
    });

    const tips = [
      '📌 Use the Pomodoro technique — 25 min focus, 5 min break',
      '🧠 Active recall beats re-reading: test yourself after each session',
      '🔄 Spaced repetition: revisit topics after 1 day, 3 days, then 1 week',
      '💧 Stay hydrated — dehydration reduces cognitive performance by up to 20%',
      `⏱️ With ${days} days remaining, aim to cover all topics by Day ${Math.round(days * 0.7)}`,
      '🌙 Sleep consolidates memory — aim for 7-8 hours every night',
    ];

    setGenerated({ plan, days, tips, subjectList, colors });
    setLoading(false);
    setActiveDay(0);
  };

  const resetPlan = () => { setGenerated(null); setActiveDay(null); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Input form */}
      {!generated && (
        <div className="card fade-in" style={{ padding: 32, border: '1px solid var(--border-medium)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, boxShadow: 'var(--shadow-glow)'
            }}>📋</div>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text-primary)', marginBottom: 4 }}>
                Generate Your Study Plan
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Tell me about your goals and I&apos;ll create a personalised plan
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {/* Subjects */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                📚 Subjects to study <span style={{ color: '#f87171' }}>*</span>
              </label>
              <input
                className="input-field"
                placeholder="e.g. Mathematics, Physics, Chemistry, Biology"
                value={form.subjects}
                onChange={(e) => handleChange('subjects', e.target.value)}
                id="plan-subjects-input"
              />
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Separate multiple subjects with commas</p>
            </div>

            {/* Goal */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                🎯 Your main goal
              </label>
              <input
                className="input-field"
                placeholder="e.g. Pass final exams with A grades, Master calculus, Prepare for SAT"
                value={form.goal}
                onChange={(e) => handleChange('goal', e.target.value)}
                id="plan-goal-input"
              />
            </div>

            {/* Exam date */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                📅 Exam / deadline date
              </label>
              <input
                className="input-field"
                type="date"
                value={form.examDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => handleChange('examDate', e.target.value)}
                id="plan-exam-date-input"
                style={{ colorScheme: 'dark' }}
              />
            </div>

            {/* Daily hours */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                ⏱️ Daily study hours: <span style={{ color: 'var(--purple-400)' }}>{form.dailyHours}h</span>
              </label>
              <input
                type="range" min="1" max="8" step="0.5"
                value={form.dailyHours}
                onChange={(e) => handleChange('dailyHours', e.target.value)}
                id="plan-daily-hours-input"
                style={{
                  width: '100%', accentColor: '#7c3aed', height: 4,
                  borderRadius: 4, cursor: 'pointer'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>1h (Light)</span>
                <span>4h (Moderate)</span>
                <span>8h (Intense)</span>
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                💪 Overall difficulty
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleChange('difficulty', d)}
                    id={`difficulty-${d.toLowerCase()}`}
                    style={{
                      flex: 1, padding: '10px 0', borderRadius: 10,
                      border: `1px solid ${form.difficulty === d ? 'var(--purple-500)' : 'var(--border-subtle)'}`,
                      background: form.difficulty === d ? 'rgba(139,92,246,0.15)' : 'transparent',
                      color: form.difficulty === d ? 'var(--purple-400)' : 'var(--text-muted)',
                      cursor: 'pointer', fontSize: 13, fontWeight: 600,
                      transition: 'all 0.15s', fontFamily: 'var(--font-body)'
                    }}
                  >
                    {d === 'Easy' ? '😊' : d === 'Medium' ? '😤' : '🔥'} {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Study style */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                🎨 Study style
              </label>
              <select
                className="input-field"
                value={form.studyStyle}
                onChange={(e) => handleChange('studyStyle', e.target.value)}
                id="plan-style-select"
              >
                <option value="balanced">⚖️ Balanced (recommended)</option>
                <option value="intense">🔥 Intense (long sessions)</option>
                <option value="spaced">🔄 Spaced repetition focus</option>
                <option value="visual">🎨 Visual learning first</option>
              </select>
            </div>

            {/* Priorities */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                ⚠️ Weak areas or priorities
              </label>
              <textarea
                className="input-field"
                placeholder="e.g. I struggle with integration in Maths, need more work on organic chemistry reactions..."
                value={form.priorities}
                onChange={(e) => handleChange('priorities', e.target.value)}
                rows={3}
                id="plan-priorities-input"
              />
            </div>
          </div>

          {/* Generate button */}
          <div style={{ marginTop: 28, display: 'flex', gap: 12, alignItems: 'center' }}>
            <button
              className="btn btn-primary"
              onClick={generatePlan}
              disabled={!form.subjects.trim() || loading}
              id="generate-plan-btn"
              style={{ fontSize: 15, padding: '14px 32px', borderRadius: 12 }}
            >
              {loading ? (
                <>
                  <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⚙️</span>
                  Generating your plan...
                </>
              ) : (
                <>🧠 Generate AI Study Plan</>
              )}
            </button>
            {loading && (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Analysing your goals and crafting the perfect schedule…
              </p>
            )}
          </div>
        </div>
      )}

      {/* Generated plan */}
      {generated && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Plan header */}
          <div className="card" style={{
            padding: 28,
            background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))',
            border: '1px solid var(--border-medium)'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 28 }}>🎯</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--text-primary)' }}>
                    Your Personalised Study Plan
                  </h2>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {generated.days} days to go &bull; {form.dailyHours}h daily &bull; {form.difficulty} level &bull; {form.studyStyle} style
                </p>
                {form.goal && (
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    marginTop: 10, padding: '6px 14px',
                    background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)',
                    borderRadius: 100, fontSize: 13, color: 'var(--cyan-400)'
                  }}>
                    🎯 {form.goal}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
                <button className="btn btn-secondary" onClick={resetPlan} id="edit-plan-btn">✏️ Edit</button>
                <button className="btn btn-primary" id="save-plan-btn">💾 Save Plan</button>
              </div>
            </div>

            {/* Subjects chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
              {generated.subjectList.map((sub, i) => (
                <span key={sub} style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 14px', borderRadius: 100,
                  background: `${generated.colors[i % generated.colors.length]}15`,
                  border: `1px solid ${generated.colors[i % generated.colors.length]}35`,
                  fontSize: 13, color: generated.colors[i % generated.colors.length], fontWeight: 600
                }}>
                  📚 {sub}
                </span>
              ))}
            </div>
          </div>

          {/* Day selector */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {generated.plan.map((d, i) => (
              <button
                key={d.day}
                onClick={() => setActiveDay(i)}
                id={`day-tab-${d.day.toLowerCase()}`}
                style={{
                  flex: '0 0 auto', padding: '10px 18px',
                  borderRadius: 12, border: 'none',
                  cursor: 'pointer', fontFamily: 'var(--font-body)',
                  fontSize: 13, fontWeight: 700,
                  transition: 'all 0.2s',
                  background: activeDay === i
                    ? 'var(--gradient-primary)'
                    : 'var(--bg-card)',
                  color: activeDay === i ? 'white' : 'var(--text-secondary)',
                  boxShadow: activeDay === i ? 'var(--shadow-glow)' : 'none',
                  border: `1px solid ${activeDay === i ? 'transparent' : 'var(--border-subtle)'}`,
                }}
              >
                {d.shortDay}
                <div style={{ fontSize: 10, fontWeight: 500, opacity: 0.8, marginTop: 1 }}>
                  {d.isRest ? 'Rest' : `${d.totalHours}h`}
                </div>
              </button>
            ))}
          </div>

          {/* Active day detail */}
          {activeDay !== null && (
            <div className="card fade-in" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'var(--gradient-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                }}>📅</div>
                <div>
                  <h3 style={{ fontSize: 18, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: 2 }}>
                    {generated.plan[activeDay].day}
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {generated.plan[activeDay].isRest
                      ? '🌿 Rest & light revision day'
                      : `${generated.plan[activeDay].sessions.length} sessions — ${generated.plan[activeDay].totalHours}h total`}
                  </p>
                </div>
              </div>

              {generated.plan[activeDay].isRest ? (
                <div style={{
                  textAlign: 'center', padding: '40px 20px',
                  background: 'rgba(52,211,153,0.06)',
                  border: '1px solid rgba(52,211,153,0.2)',
                  borderRadius: 14
                }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
                  <h4 style={{ fontSize: 16, color: 'var(--emerald-400)', marginBottom: 8 }}>Rest & Recovery Day</h4>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 320, margin: '0 auto' }}>
                    Your brain consolidates memories during rest. Do 30–45 mins of light revision or flashcard review only!
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {generated.plan[activeDay].sessions.map((session, si) => (
                    <div key={si} style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '16px 20px',
                      background: `${session.color}10`,
                      border: `1px solid ${session.color}30`,
                      borderLeft: `4px solid ${session.color}`,
                      borderRadius: 12
                    }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        background: `${session.color}20`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, flexShrink: 0
                      }}>📚</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 4 }}>
                          {session.subject}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <span style={{
                            fontSize: 12, color: session.color,
                            background: `${session.color}15`, padding: '3px 10px',
                            borderRadius: 100, fontWeight: 600
                          }}>
                            {session.type}
                          </span>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>⏱️ {session.duration}</span>
                        </div>
                      </div>
                      <input type="checkbox" style={{ accentColor: session.color, width: 18, height: 18, cursor: 'pointer' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI Tips */}
          <div className="card" style={{ padding: 24 }}>
            <div className="section-title">💡 AI Study Tips for Your Plan</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
              {generated.tips.map((tip, i) => (
                <div key={i} style={{
                  padding: '14px 16px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 12, fontSize: 13, color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  animationDelay: `${i * 0.08}s`
                }} className="fade-in">
                  {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
