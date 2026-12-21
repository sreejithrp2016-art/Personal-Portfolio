import { useEffect, useRef } from 'react';

const LOGS = [
  { text: '✓ login_test PASSED', type: 'pass' },
  { text: '✗ checkout_test FAILED', type: 'fail' },
  { text: 'GET /api/users 200 OK', type: 'api' },
  { text: '✓ cart_test PASSED', type: 'pass' },
  { text: '✗ payment_test FAILED', type: 'fail' },
  { text: 'POST /api/orders 201', type: 'api' },
  { text: '✓ search_test PASSED', type: 'pass' }
];

export default function TestLogRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let drops = [];
    let rafId = null;

    const getColor = (type, opacity) => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        return `rgba(90, 90, 98, ${(opacity * 0.55).toFixed(3)})`;
      }
      if (type === 'pass') return `rgba(63, 185, 80, ${opacity})`;
      if (type === 'fail') return `rgba(255, 59, 59, ${opacity})`;
      return `rgba(150, 150, 150, ${opacity})`;
    };

    const createDrops = () => {
      const baseCount = Math.floor((width * height) / 22000);
      const count = width < 700 ? Math.max(4, Math.floor(baseCount / 2)) : Math.max(8, baseCount);

      drops = Array.from({ length: count }, () => {
        const log = LOGS[Math.floor(Math.random() * LOGS.length)];
        return {
          x: Math.random() * Math.max(40, width - 140),
          y: Math.random() * height,
          speed: 0.3 + Math.random() * 0.6,
          opacity: +(0.08 + Math.random() * 0.12).toFixed(2),
          text: log.text,
          type: log.type
        };
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      createDrops();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        ctx.fillStyle = getColor(d.type, d.opacity);
        ctx.fillText(d.text, d.x, d.y);

        if (!reducedMotion) {
          d.y += d.speed;
          if (d.y > height + 20) {
            d.y = -20;
            d.x = Math.random() * Math.max(40, width - 140);
          }
        }
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();

    const onResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      resize();
      draw();
    };

    window.addEventListener('resize', onResize);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} id="test-log-rain" aria-hidden="true" />;
}
