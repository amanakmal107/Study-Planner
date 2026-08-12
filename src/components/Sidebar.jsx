import { useState } from 'react';
import './Sidebar.css';

const navItems = [
  {
    section: 'Main',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
      { id: 'ai-chat',   label: 'AI Assistant', icon: '🤖', badge: 'AI' },
      { id: 'planner',   label: 'Study Planner', icon: '📋' },
    ]
  },
  {
    section: 'Tools',
    items: [
      { id: 'subjects',  label: 'My Subjects',  icon: '📚' },
      { id: 'calendar',  label: 'Calendar',     icon: '📅' },
      { id: 'pomodoro',  label: 'Focus Timer',  icon: '⏱️' },
      { id: 'progress',  label: 'Progress',     icon: '📈' },
    ]
  }
];

export default function Sidebar({ active, onNavigate }) {
  const [open, setOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setOpen(false);
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Toggle sidebar"
      >
        {open ? '✕' : '☰'}
      </button>

      {/* Overlay on mobile */}
      <div
        className={`sidebar-overlay ${open ? 'visible' : ''}`}
        onClick={() => setOpen(false)}
      />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo" onClick={() => handleNav('dashboard')} style={{ cursor: 'pointer' }}>
          <div className="logo-icon">🧠</div>
          <div className="logo-text">
            <span className="logo-name">StudyAI</span>
            <span className="logo-tagline">Intelligent Planner</span>
          </div>
        </div>

        {/* XP bar */}
        <div className="xp-bar-wrap">
          <div className="xp-bar-label">
            <span>Level 5 Scholar</span>
            <span>2,400 / 3,000 XP</span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: '80%' }} />
          </div>
        </div>

        {/* Navigation */}
        <div className="sidebar-scroll">
          {navItems.map((section) => (
            <div key={section.section}>
              <div className="nav-section-label">{section.section}</div>
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className={`nav-item ${active === item.id ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                  id={`nav-${item.id}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                  {item.badge && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">S</div>
            <div className="user-info">
              <div className="user-name">Study Student</div>
              <div className="user-status">Online</div>
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>⚙️</span>
          </div>
        </div>
      </aside>
    </>
  );
}
