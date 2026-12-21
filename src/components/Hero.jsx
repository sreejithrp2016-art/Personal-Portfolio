import { useEffect, useState } from 'react';
import { ROLES } from '../data/portfolioData';
import { createRipple } from '../utils/animations';
import profileImg from '../assets/profile.jpg';

export default function Hero() {
  const [roleText, setRoleText] = useState(ROLES[0]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rIdx = 0;
    let cIdx = ROLES[0].length;
    let deleting = true;
    let timer;

    const tick = () => {
      const word = ROLES[rIdx];
      if (deleting) {
        cIdx--;
        setRoleText(word.slice(0, cIdx));
        if (cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % ROLES.length;
          timer = setTimeout(tick, 350);
          return;
        }
        timer = setTimeout(tick, 45);
      } else {
        cIdx++;
        setRoleText(word.slice(0, cIdx));
        if (cIdx === word.length) {
          deleting = true;
          timer = setTimeout(tick, 1800);
          return;
        }
        timer = setTimeout(tick, 75);
      }
    };

    timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="hero" id="hero">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="container hero-wrapper">
        <div>
          <div className="availability-pill hero-anim hero-anim-d1">
            <span className="status-dot" />
            <span>OPEN TO OPPORTUNITIES</span>
          </div>

          <h1 className="hero-name hero-anim hero-anim-d2">
            SREEJITH<span>.</span>
          </h1>

          <div className="hero-role-bar hero-anim hero-anim-d3" aria-live="polite">
            <span>{roleText}</span>
            <span className="role-cursor" />
          </div>

          <h2 className="hero-headline hero-anim hero-anim-d4">&quot;I Find What Others Miss.&quot;</h2>

          <p className="hero-bio hero-anim hero-anim-d5">
            Quality Analyst specializing in web application, mobile application, API, and software quality testing.
            I focus on identifying critical defects, validating complex workflows, and ensuring seamless user experiences.
          </p>

          <div className="hero-ctas hero-anim hero-anim-d6">
            <a href="#projects" className="btn btn-primary magnetic" onClick={createRipple}>
              <span>VIEW MY WORK</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
            <a
              href="/Sreejith_R_QA_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary magnetic"
              onClick={createRipple}
              title="Preview Sreejith R. QA Resume (PDF)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span>DOWNLOAD RESUME</span>
            </a>
          </div>
        </div>

        <div className="hero-visual hero-anim-visual">
          <div className="profile-frame">
            <img
              src={profileImg}
              alt="Sreejith R. — QA Engineer"
              className="profile-photo"
              loading="eager"
            />
          </div>

          <div className="floating-tag t1">API</div>
          <div className="floating-tag t2">BUG-FREE</div>
          <div className="floating-tag t3">TESTING</div>
          <div className="floating-tag t4">AUTOMATION</div>
        </div>
      </div>
    </section>
  );
}
