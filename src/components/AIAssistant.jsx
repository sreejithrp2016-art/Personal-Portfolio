import { useEffect, useRef, useState } from 'react';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Sreejith's AI Portfolio Assistant. 👋\nI'm here to help you explore Sreejith's professional profile, QA experience, technical skills, projects, and career background.\nWhat would you like to know?"
};

const QUICK_QUESTIONS = [
  'Who is Sreejith?',
  'Tell me about his experience.',
  'What are his technical skills?',
  'What testing tools does he know?',
  'Tell me about his projects.',
  'Is he experienced in API Testing?',
  'Can I view his resume?',
  'How can I contact him?'
];

function renderRichText(text) {
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)]+)\)|https?:\/\/[^\s)]+|mailto:[^\s)]+|sreejithrp2016@gmail\.com)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      const isExternal = href.startsWith('http') || href.endsWith('.pdf');
      parts.push(
        <a
          key={key++}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="ai-inline-link"
        >
          {label}
        </a>
      );
    } else if (match[0] === 'sreejithrp2016@gmail.com') {
      parts.push(
        <a key={key++} href="mailto:sreejithrp2016@gmail.com" className="ai-inline-link">
          sreejithrp2016@gmail.com
        </a>
      );
    } else {
      const url = match[0];
      const isMail = url.startsWith('mailto:');
      parts.push(
        <a
          key={key++}
          href={url}
          target={isMail ? undefined : '_blank'}
          rel={isMail ? undefined : 'noopener noreferrer'}
          className="ai-inline-link"
        >
          {isMail ? url.replace('mailto:', '') : url}
        </a>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = async (text, options = {}) => {
    const { isRetry = false, retryMessageId = null } = options;
    const trimmed = (text ?? input).trim();
    if (!trimmed || loading || inFlightRef.current) return;

    inFlightRef.current = true;
    setLoading(true);

    let historyForApi;
    if (isRetry) {
      if (retryMessageId) {
        setMessages((prev) => prev.filter((m) => m.id !== retryMessageId));
      }
      historyForApi = messages
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));
    } else {
      const userMsg = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed
      };
      historyForApi = [...messages.filter((m) => m.id !== 'welcome' && !m.isError)]
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi
        })
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : {};

      if (!res.ok || !contentType.includes('application/json') || !data.reply) {
        const errorText =
          data.error || "Sorry, I'm temporarily unable to respond. Please try again.";
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: errorText,
            isError: true,
            retryText: trimmed
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            content: data.reply,
            showResumeActions: /resume|cv/i.test(trimmed)
          }
        ]);
      }
    } catch (err) {
      const isTimeout = err?.name === 'AbortError';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: isTimeout
            ? 'The request took too long. Please try again.'
            : "Sorry, I'm temporarily unable to respond. Please try again.",
          isError: true,
          retryText: trimmed
        }
      ]);
    } finally {
      clearTimeout(timeoutId);
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClear = () => {
    setMessages([WELCOME_MESSAGE]);
    setInput('');
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard errors in unsupported contexts
    }
  };

  return (
    <>
      <button
        type="button"
        className={`ai-fab ${open ? 'active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI Assistant' : 'Ask AI Assistant'}
        aria-expanded={open}
        title="Ask AI Assistant"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 8V4H8" />
          <rect x="4" y="8" width="16" height="12" rx="2" />
          <path d="M2 14h2" />
          <path d="M20 14h2" />
          <path d="M15 13v2" />
          <path d="M9 13v2" />
        </svg>
      </button>

      {open && (
        <aside className="ai-panel" role="dialog" aria-label="Sreejith's AI Portfolio Assistant">
          <header className="ai-panel-header">
            <div className="ai-header-info">
              <span className="ai-avatar" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 8V4H8" />
                  <rect x="4" y="8" width="16" height="12" rx="2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
                </svg>
              </span>
              <div>
                <h3 className="ai-title">Sreejith&apos;s AI Assistant</h3>
                <span className="ai-subtitle">Portfolio &amp; QA Career Guide</span>
              </div>
            </div>
            <div className="ai-header-actions">
              <button
                type="button"
                className="ai-icon-btn"
                onClick={handleClear}
                aria-label="Clear chat"
                title="Clear conversation"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                title="Close"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </header>

          <div className="ai-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-msg ai-msg-${msg.role} ${msg.isError ? 'ai-msg-error' : ''}`}>
                <div className="ai-msg-bubble">
                  <div className="ai-msg-text">{renderRichText(msg.content)}</div>

                  {msg.showResumeActions && (
                    <div className="ai-resume-actions">
                      <a
                        href="/Sreejith_R_QA_Resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ai-resume-btn"
                      >
                        View Resume
                      </a>
                      <a
                        href="/Sreejith_R_QA_Resume.pdf"
                        download="Sreejith_R_QA_Resume.pdf"
                        className="ai-resume-btn secondary"
                      >
                        Download Resume
                      </a>
                    </div>
                  )}

                  {msg.isError && msg.retryText && (
                    <button
                      type="button"
                      className="ai-copy-btn"
                      onClick={() => sendMessage(msg.retryText, { isRetry: true, retryMessageId: msg.id })}
                      disabled={loading}
                      title="Retry request"
                    >
                      Retry
                    </button>
                  )}

                  {msg.role === 'assistant' && msg.id !== 'welcome' && !msg.isError && (
                    <button
                      type="button"
                      className="ai-copy-btn"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      title="Copy response"
                    >
                      {copiedId === msg.id ? 'Copied!' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="ai-msg ai-msg-assistant">
                <div className="ai-msg-bubble ai-typing" aria-label="AI is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="ai-suggestions">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="ai-chip"
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            className="ai-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about Sreejith's QA skills, projects..."
              aria-label="Message AI Assistant"
              disabled={loading}
              maxLength={1000}
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              title="Send message"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
