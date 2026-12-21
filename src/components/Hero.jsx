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
              VIEW MY WORK
            </a>
            <a
              href="[YOUR RESUME LINK]"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary magnetic"
              onClick={createRipple}
            >
              DOWNLOAD RESUME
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
