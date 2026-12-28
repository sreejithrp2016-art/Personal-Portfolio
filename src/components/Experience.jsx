import { TIMELINE } from '../data/portfolioData';

const categories = ['EXPERIENCE', 'EDUCATION', 'CERTIFICATIONS'];

function TimelineIcon({ index }) {
  if (index === 0) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

export default function Experience() {
  return (
    <section className="section" id="experience">
      <div className="container">
        <div className="timeline-header-center reveal">
          <div className="timeline-eyebrow-line">
            <span>MY JOURNEY</span>
          </div>
          <h2 className="section-title">
            Career &amp; Academic <span style={{ color: 'var(--accent-primary)' }}>Timeline</span>
          </h2>
          <p className="timeline-sub">
            A detailed timeline of my education, certifications, and professional milestones.
          </p>
          <div className="timeline-header-bar" />
        </div>

        <div className="scroll-stack">
          {TIMELINE.map((item, idx) => (
            <div
              className="scroll-stack-item"
              style={{ '--stack-index': idx }}
              key={item.date + idx}
            >
              <article className="scroll-stack-card">
                <div className="scroll-stack-top">
                  <div className="ref-card-head">
                    <div className="ref-card-icon">
                      <TimelineIcon index={idx} />
                    </div>
                    <div>
                      <div className="ref-card-meta">
                        {item.date.toUpperCase() === 'CERTIFICATION'
                          ? 'CERTIFICATION'
                          : `${categories[idx] || 'MILESTONE'} • ${item.date}`}
                      </div>
                      <h3 className="ref-card-role">{item.role}</h3>
                      <div className="ref-card-org">{item.org}</div>
                    </div>
                  </div>
                  <span className="scroll-stack-num" aria-hidden="true">
                    0{idx + 1} / 0{TIMELINE.length}
                  </span>
                </div>

                <ul className="ref-card-list">
                  {item.items.map((li) => (
                    <li key={li}>
                      <span className="ref-check" aria-hidden="true">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
