import { useState, useRef, useEffect, useCallback } from 'react';
import './AIChat.css';

// ── AI response engine ────────────────────────────────────────────────────────
const buildAIResponse = (userMessage) => {
  const msg = userMessage.toLowerCase();

  if (msg.includes('study plan') || msg.includes('schedule') || msg.includes('plan for')) {
    const subjects = msg.match(/(?:for|study|plan)\s+([a-zA-Z\s,]+?)(?:\s+(?:in|over|within|for)|$)/)?.[1]?.trim() || 'your subjects';
    return {
      text: `Great idea! Here's a personalized study plan I've crafted for **${subjects}**. I've optimised your schedule based on spaced repetition and active recall principles — the most effective learning techniques:`,
      plan: {
        title: `📅 7-Day Study Plan — ${subjects.split(' ').slice(0,3).join(' ')}`,
        days: [
          { day: 'Monday',    subject: 'Core Concepts & Theory',     duration: '2h 30m' },
          { day: 'Tuesday',   subject: 'Practice Problems',          duration: '2h 00m' },
          { day: 'Wednesday', subject: 'Review & Flashcards',        duration: '1h 30m' },
          { day: 'Thursday',  subject: 'Deep Dive — Hard Topics',    duration: '3h 00m' },
          { day: 'Friday',    subject: 'Past Papers / Mock Test',    duration: '2h 30m' },
          { day: 'Saturday',  subject: 'Weak Areas Focus',           duration: '2h 00m' },
          { day: 'Sunday',    subject: 'Rest & Light Revision',      duration: '45m' },
        ]
      },
      followUp: '💡 Tip: Use the **Pomodoro Timer** to stay focused during each block. Would you like me to adjust any day?'
    };
  }

  if (msg.includes('motivat') || msg.includes('procrastinat') || msg.includes('focus')) {
    return {
      text: `I totally understand — staying motivated is one of the hardest parts of studying! Here are some science-backed strategies:

**🎯 Beat Procrastination:**
• **2-Minute Rule** — If it takes less than 2 mins, do it now
• **Temptation Bundling** — Pair studying with something you enjoy (coffee, music)
• **Implementation Intention** — "I will study at 6 PM at my desk"

**⚡ Boost Focus:**
• Use the **Pomodoro Technique** — 25 min focus + 5 min break
• Put your phone in another room
• Use ambient study music (lofi beats work great!)

**🏆 Stay Motivated:**
• Track daily streaks — even 15 minutes counts!
• Celebrate small wins — reward yourself after each session
• Visualize your end goal every morning

You've got this! 💪 Want me to set up a motivational study plan?`
    };
  }

  if (msg.includes('tip') || msg.includes('trick') || msg.includes('how to study') || msg.includes('technique')) {
    return {
      text: `Here are the **top scientifically-proven study techniques** used by top students worldwide:

**🧠 Active Recall** *(#1 most effective)*
Don't just re-read — close the book and test yourself! Use flashcards or practice questions after each topic.

**🔄 Spaced Repetition**
Review material at increasing intervals: 1 day → 3 days → 1 week → 2 weeks. This fights the forgetting curve!

**🖊️ The Feynman Technique**
Explain a concept in simple terms as if teaching a child. If you can't, you don't know it well enough.

**📝 Mind Mapping**
Draw visual diagrams connecting ideas — great for complex subjects with many relationships.

**✅ The Pomodoro Technique**
25-minute focused sessions with 5-minute breaks. Keeps your brain fresh and prevents burnout.

**🌙 Prioritize Sleep**
Consolidation happens during sleep — 7-8 hours is non-negotiable for peak retention!

Which technique would you like to explore more? I can create a custom plan using any of these! 🚀`
    };
  }

  if (msg.includes('exam') || msg.includes('test') || msg.includes('quiz')) {
    const daysMatch = msg.match(/(\d+)\s*(?:day|week|hour)/);
    const timeLeft = daysMatch ? daysMatch[0] : '2 weeks';
    return {
      text: `Exam preparation mode activated! 🎯 With **${timeLeft}** to go, here's your optimized exam strategy:

**Week 1 — Foundation:**
• Identify all topics in the syllabus
• Create summary notes for each section
• Complete all past paper questions (without looking at answers)

**Week 2 — Reinforcement:**
• Mock exam under timed conditions every 2 days
• Review mistakes — each error is a learning opportunity
• Intense focus on weak areas (the 80/20 rule)

**Final 48 Hours:**
• Light revision only — no new material
• Prepare everything the night before (pens, water, ID)
• 8 hours sleep is mandatory!
• Eat a proper breakfast on exam day

**📊 Confidence Boosters:**
✓ Study in the same environment as the exam
✓ Practice writing answers by hand if it's paper-based
✓ Tell yourself "I am prepared" — mindset matters!

Want me to build a day-by-day countdown plan? 📅`
    };
  }

  if (msg.includes('math') || msg.includes('maths') || msg.includes('calculus') || msg.includes('algebra')) {
    return {
      text: `Mathematics is all about **practice and pattern recognition**! Here's my strategy for mastering maths:

**Step 1: Understand, Don't Memorise** 📐
Formulas you understand are never forgotten. Always ask "why does this work?"

**Step 2: Problem Sets** ✏️
Do at least 10-15 problems per concept. Start easy, then escalate difficulty.

**Step 3: Error Journal** 📔
Keep a dedicated notebook of every mistake. Review it weekly — you'll stop making the same errors.

**Step 4: Timed Practice** ⏱️
Math exams are time-pressured. Practice under exam conditions regularly.

**Step 5: Conceptual Bridges** 🌉
Link new concepts to ones you already know. Math builds on itself!

**📚 Resources I recommend:**
• Khan Academy for video explanations
• Wolfram Alpha to check working
• Practice papers from your exam board

What specific maths topic are you working on? I can give more targeted help! 🎯`
    };
  }

  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('start')) {
    return {
      text: `Hey there! 👋 I'm **StudyBot**, your AI-powered learning companion!

I'm here to help you:
📋 **Create personalised study plans** — just tell me your subjects & deadline
🧠 **Share proven study techniques** that top students swear by
💪 **Keep you motivated** when things get tough
📝 **Explain complex topics** in simple terms
⏱️ **Optimize your study sessions** with science-backed methods

**Try asking me:**
• *"Create a study plan for Physics and Chemistry, exam in 2 weeks"*
• *"Give me tips to stop procrastinating"*
• *"How do I study math effectively?"*
• *"I have a biology exam tomorrow, help!"*

What would you like to work on today? 🚀`
    };
  }

  if (msg.includes('biology') || msg.includes('science') || msg.includes('chemistry') || msg.includes('physics')) {
    const subject = msg.includes('biology') ? 'Biology' : msg.includes('chemistry') ? 'Chemistry' : 'Physics';
    return {
      text: `**${subject}** is a fascinating subject! Here are my top strategies for mastering it:

**🔬 For ${subject} success:**

**1. Visual Learning First**
Draw diagrams, flowcharts, and mind maps. ${subject} is highly visual — pictures stick better than text.

**2. Active Application**
Connect concepts to real-world examples. This creates stronger neural pathways for recall.

**3. Terminology Mastery**
Build a glossary as you go. Medical/scientific terminology is half the battle!

**4. Past Paper Practice**
Examiners love recurring question styles. Do 3+ past papers per topic to spot patterns.

**5. Teaching Back**
Teach the concept to someone (or your pet! 🐾). If you stumble, that's your weak spot.

**📖 Topic-Specific Tips:**
• Use mnemonics for lists (e.g., organelles, elements)
• For processes (e.g., photosynthesis, reactions) — draw it as a flowchart
• For calculations — practice the exact formula format

Want me to create a ${subject} study plan? 📚`
    };
  }

  // Default thoughtful response
  return {
    text: `That's a great question! 🤔 Let me give you my best insight on that.

Based on what you've shared, here are my recommendations:

**📌 Key Approach:**
Break your goal into smaller, manageable chunks. Research shows that **micro-goals** (15-30 min focused tasks) are far more achievable than large vague targets.

**🗓️ Suggested Next Steps:**
1. Identify the 3 most important topics you need to cover
2. Allocate specific time blocks in your day (even 20 minutes helps!)
3. Use active recall after each session — don't just re-read
4. Track your progress to stay accountable

**💡 Remember:**
Consistency beats intensity. 30 minutes every day beats 5 hours on weekends!

Want me to create a **personalised study plan** or help with something specific? Just tell me your subjects and timeline! 📅`
  };
};

// ── Quick prompts ─────────────────────────────────────────────────────────────
const QUICK_PROMPTS = [
  { icon: '📋', label: 'Create study plan' },
  { icon: '💡', label: 'Study tips & tricks' },
  { icon: '⚡', label: 'Beat procrastination' },
  { icon: '📝', label: 'Exam preparation' },
  { icon: '🧠', label: 'Memory techniques' },
  { icon: '⏱️', label: 'Time management' },
];

const WELCOME_FEATURES = [
  { icon: '📋', title: 'Personalised Plans', desc: 'Tell me your subjects & deadline' },
  { icon: '🎯', title: 'Proven Techniques', desc: 'Science-backed study methods' },
  { icon: '💪', title: 'Motivation Boost', desc: 'Stay on track when it gets tough' },
  { icon: '📊', title: 'Track Progress', desc: 'Monitor your learning journey' },
];

// ── Time helper ───────────────────────────────────────────────────────────────
const getTime = () =>
  new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

// ── Component ─────────────────────────────────────────────────────────────────
export default function AIChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const autoResize = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 150) + 'px';
  };

  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      text: trimmed,
      time: getTime()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = '48px';
    setIsTyping(true);

    // Simulate AI "thinking" delay (800ms – 1600ms)
    const delay = 800 + Math.random() * 800;
    await new Promise((r) => setTimeout(r, delay));

    const response = buildAIResponse(trimmed);
    const aiMsg = {
      id: Date.now() + 1,
      role: 'ai',
      text: response.text,
      plan: response.plan || null,
      followUp: response.followUp || null,
      time: getTime()
    };

    setIsTyping(false);
    setMessages((prev) => [...prev, aiMsg]);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  const clearChat = () => setMessages([]);

  // Render a single message text with basic bold markdown
  const renderText = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      // Render newlines
      return part.split('\n').map((line, j) => (
        <span key={`${i}-${j}`}>
          {line}
          {j < part.split('\n').length - 1 && <br />}
        </span>
      ));
    });
  };

  return (
    <div className="chat-wrapper">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-ai-avatar">🤖</div>
        <div className="chat-ai-info">
          <h3>StudyBot AI</h3>
          <p>Always online &mdash; ready to help</p>
        </div>
        <div className="chat-header-actions">
          <button
            className="btn btn-ghost"
            onClick={clearChat}
            style={{ fontSize: 13, padding: '6px 12px', borderRadius: 8 }}
            title="Clear conversation"
            id="clear-chat-btn"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="quick-prompts">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p.label}
            className="quick-prompt-chip"
            onClick={() => sendMessage(p.label)}
            id={`quick-prompt-${p.label.replace(/\s+/g, '-').toLowerCase()}`}
          >
            <span>{p.icon}</span>
            {p.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <div className="chat-welcome-icon">🧠</div>
            <h2>Hey, I&rsquo;m StudyBot! 👋</h2>
            <p>
              Your AI-powered study companion. Ask me anything about studying,
              get personalised plans, or find the motivation to crush your goals!
            </p>
            <div className="welcome-features">
              {WELCOME_FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="welcome-feature"
                  onClick={() => sendMessage(f.title)}
                  id={`welcome-feature-${f.title.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <span className="welcome-feature-icon">{f.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{f.title}</div>
                    <div>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="msg-avatar">
                {msg.role === 'ai' ? '🤖' : '👤'}
              </div>
              <div className="msg-content-wrap">
                <div className="msg-bubble">
                  {renderText(msg.text)}
                  {/* Study plan table */}
                  {msg.plan && (
                    <div className="chat-plan-block" style={{ marginTop: 14 }}>
                      <h4>📅 {msg.plan.title}</h4>
                      {msg.plan.days.map((d) => (
                        <div key={d.day} className="plan-day-row">
                          <span className="plan-day-name">{d.day}</span>
                          <span className="plan-day-subject">{d.subject}</span>
                          <span className="plan-day-duration">{d.duration}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Follow up hint */}
                  {msg.followUp && (
                    <div style={{
                      marginTop: 12,
                      padding: '10px 14px',
                      background: 'rgba(6,182,212,0.08)',
                      border: '1px solid rgba(6,182,212,0.2)',
                      borderRadius: 10,
                      fontSize: 13,
                      color: 'var(--cyan-400)'
                    }}>
                      {renderText(msg.followUp)}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="msg-time">{msg.time}</span>
                  {msg.role === 'ai' && (
                    <div className="msg-actions">
                      <button className="msg-action-btn" onClick={() => handleCopy(msg.text)}>📋 Copy</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="typing-indicator">
            <div className="msg-avatar" style={{ background: 'var(--gradient-primary)', width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🤖</div>
            <div className="typing-dots">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-row">
          <textarea
            ref={textareaRef}
            className="chat-input-box"
            placeholder="Ask me anything — study plans, tips, motivation..."
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(); }}
            onKeyDown={handleKeyDown}
            rows={1}
            id="chat-input"
            disabled={isTyping}
          />
          <button
            className="chat-send-btn"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            id="send-message-btn"
            aria-label="Send message"
          >
            ➤
          </button>
        </div>
        <p className="chat-hint">Press Enter to send &bull; Shift+Enter for new line</p>
      </div>
    </div>
  );
}
