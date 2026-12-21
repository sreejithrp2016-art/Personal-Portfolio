import { useEffect, useState } from 'react';
import CursorEffects from './components/CursorEffects';
import TestLogRain from './components/TestLogRain';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Contact from './components/Contact';
import CaseStudyModal from './components/CaseStudyModal';
import AIAssistant from './components/AIAssistant';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = document.querySelectorAll('.reveal');

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      document.querySelectorAll('.section-title').forEach((title) => {
        if (title.querySelector('.word-reveal')) return;
        const words = title.textContent.trim().split(/\s+/);
        title.innerHTML = words
          .map(
            (w, i) =>
              `<span class="word-reveal"><span class="word-reveal-inner" style="transition-delay:${i * 0.055}s">${w}</span></span>`
          )
          .join(' ');
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
            } else {
              entry.target.classList.remove('visible');
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    } else {
      revealEls.forEach((el) => el.classList.add('visible'));
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (sy / docHeight) * 100 : 0);
      setScrolled(sy > 30);

      let current = 'hero';
      document.querySelectorAll('section[id]').forEach((sec) => {
        if (sy >= sec.offsetTop - 160) current = sec.id;
      });
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div id="preloader" className={!loading ? 'hidden' : ''} aria-hidden="true">
        <div className="hotstar-spinner" />
      </div>

      <TestLogRain />
      <CursorEffects />

      <div id="scroll-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />

      <Navbar
        activeSection={activeSection}
        scrolled={scrolled}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <main>
        <Hero />
        <div className="section-divider" />
        <About />
        <div className="section-divider" />
        <Skills />
        <div className="section-divider" />
        <Projects onSelectProject={setSelectedProject} />
        <div className="section-divider" />
        <Experience />
        <div className="section-divider" />
        <Contact />
      </main>

      <CaseStudyModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <AIAssistant />

      <button
        id="back-to-top"
        className={scrolled && scrollProgress > 15 ? 'visible' : ''}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to Top"
        title="Back to Top"
      >
        <svg className="btt-ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle className="btt-ring-bg" cx="24" cy="24" r="21" />
          <circle
            className="btt-ring-fill"
            cx="24"
            cy="24"
            r="21"
            style={{
              strokeDasharray: 131.95,
              strokeDashoffset: 131.95 - (131.95 * Math.min(scrollProgress, 100)) / 100
            }}
          />
        </svg>
        <svg className="btt-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      </button>

      <footer>
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Sreejith R. — QA Engineer &amp; Quality Analyst. Built with precision.</p>
        </div>
      </footer>
    </>
  );
}
