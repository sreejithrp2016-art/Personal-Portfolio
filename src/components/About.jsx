import { useEffect, useRef } from 'react';
import { STATS } from '../data/portfolioData';

export default function About() {
  const statsRef = useRef(null);

  useEffect(() => {
    const grid = statsRef.current;
    if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const statValues = grid.querySelectorAll('.stat-num[data-target]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            statValues.forEach((el) => {
              if (el._rafId) cancelAnimationFrame(el._rafId);
              const target = Number(el.dataset.target);
              const suffix = el.dataset.suffix || '';
              const duration = 1100;
              const start = performance.now();
              const step = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (progress < 1) {
                  el._rafId = requestAnimationFrame(step);
                } else {
                  el._rafId = null;
                }
              };
              el._rafId = requestAnimationFrame(step);
            });
          } else {
            statValues.forEach((el) => {
              if (el._rafId) {
                cancelAnimationFrame(el._rafId);
                el._rafId = null;
              }
              el.textContent = `0${el.dataset.suffix || ''}`;
            });
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section" id="about">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">01 / About Me</span>
          <h2 className="section-title">Engineering Confidence Through Quality</h2>
        </div>

        <div className="about-editorial">
          <div className="about-lead reveal reveal-left">
            <blockquote className="about-manifesto">
              &quot;Breaking software before users do. Building confidence through quality.&quot;
            </blockquote>
            <p className="about-copy">
              I am <strong>Sreejith R.</strong>, a Quality Analyst specializing in web application, mobile application,
              API, and software quality testing. I focus on identifying critical defects, validating complex workflows,
              improving application reliability, and ensuring seamless user experiences.
            </p>
            <p className="about-copy">
              My experience includes functional testing, regression testing, API validation, automation testing,
              performance testing, and security testing across real-world software applications.
            </p>
          </div>

          <div className="about-aside reveal reveal-right">
            <div className="about-focus-panel">
              <span className="card-label">Career Focus</span>
              <h3 className="card-title">Quality Engineered Early</h3>
              <p className="card-text">
                &quot;Quality isn&apos;t tested at the end. It&apos;s engineered into every experience.&quot; Targeting QA Engineer,
                Quality Analyst, and Software Test Engineer roles where precision and reliability matter.
              </p>
            </div>

            <div className="stats-strip" id="stats-grid" ref={statsRef}>
              {STATS.map((s) => (
                <div className="stat-item" key={s.label}>
                  <div className="stat-num" data-target={s.target} data-suffix={s.suffix}>
                    {s.target}
                    {s.suffix}
                  </div>
                  <div className="stat-caption">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
