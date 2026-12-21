import { useState } from 'react';
import { SKILL_CATEGORIES } from '../data/portfolioData';

export default function Skills() {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeCat = SKILL_CATEGORIES[activeIdx];

  return (
    <section className="section" id="skills">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">02 / Technical Skills</span>
          <h2 className="section-title">QA Arsenal &amp; Capabilities</h2>
          <p className="section-subtitle">
            Select a discipline to explore tools, testing coverage, and proficiency.
          </p>
        </div>

        <div className="skills-stage">
          <div className="skills-nav reveal reveal-left" role="tablist" aria-label="Skill Categories">
            {SKILL_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.title}
                role="tab"
                aria-selected={activeIdx === idx}
                className={`skills-tab ${activeIdx === idx ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="skills-tab-num">0{idx + 1}</span>
                <span className="skills-tab-title">{cat.title}</span>
                <span className="skills-tab-badge">{cat.badge}</span>
              </button>
            ))}
          </div>

          <div className="skills-showcase reveal reveal-right" role="tabpanel">
            <div className="skills-showcase-head">
              <span className="proficiency-badge">{activeCat.badge}</span>
              <h3 className="skills-showcase-title">{activeCat.title}</h3>
              {activeCat.desc && <p className="card-text">{activeCat.desc}</p>}
            </div>

            <div className="skills-cloud" key={activeCat.title}>
              {activeCat.tags.map((tag, i) => (
                <span
                  className="skill-pill-float"
                  style={{ animationDelay: `${i * 0.05}s` }}
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
