import { CASE_STUDIES } from '../data/portfolioData';

export default function Projects({ onSelectProject }) {
  return (
    <section className="section" id="projects">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">03 / Case Studies</span>
          <h2 className="section-title">Selected QA Work &amp; Testing</h2>
          <p className="section-subtitle">
            Real-world quality assurance engagements presented with a focus on methodology, coverage, and reliability.
          </p>
        </div>

        <div className="case-rows">
          {CASE_STUDIES.map((proj, idx) => (
            <article
              className={`case-row reveal ${idx % 2 === 0 ? 'reveal-left' : 'reveal-right'}`}
              key={proj.eyebrow}
            >
              <div className="case-row-index" aria-hidden="true">
                0{idx + 1}
              </div>

              <div className="case-row-main">
                <span className="project-num">{proj.eyebrow}</span>
                <h3 className="case-row-title">{proj.title}</h3>
                <p className="project-detail-row">
                  <strong>Problem:</strong> {proj.problem}
                </p>
                <p className="project-detail-row">
                  <strong>Testing Approach:</strong> {proj.approach}
                </p>
              </div>

              <div className="case-row-meta">
                <p className="project-detail-row">
                  <strong>My Contribution:</strong> {proj.contribution}
                </p>
                <p className="project-detail-row">
                  <strong>Key Outcome:</strong> {proj.outcome}
                </p>
                <div className="project-tools">
                  {proj.tools.map((t) => (
                    <span className="tool-pill" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <button className="case-study-btn" onClick={() => onSelectProject(proj)}>
                  View Case Study &rarr;
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
