import { useEffect, useRef } from 'react';

export default function CursorEffects() {
  const bgRef = useRef(null);
  const fxRef = useRef(null);
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const bgCanvas = bgRef.current;
    const fxCanvas = fxRef.current;
    const bgCtx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    const cursorOuter = outerRef.current;
    const cursorInner = innerRef.current;

    let w = (bgCanvas.width = fxCanvas.width = window.innerWidth);
    let h = (bgCanvas.height = fxCanvas.height = window.innerHeight);

    const onResize = () => {
      w = bgCanvas.width = fxCanvas.width = window.innerWidth;
      h = bgCanvas.height = fxCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const bgParticles = Array.from({ length: 36 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      a: Math.random() * 0.45 + 0.15
    }));

    // Hidden QA bugs revealed by the cursor spotlight
    const bugCount = Math.max(12, Math.floor((w * h) / 75000));
    const bugs = Array.from({ length: bugCount }, () => ({
      x: Math.random() * (w - 60) + 30,
      y: Math.random() * (h - 60) + 30,
      angle: (Math.random() - 0.5) * 0.5
    }));
    const SPOTLIGHT_R = 95;

    function drawBug(ctx, x, y, angle, lit) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = lit ? '#FF3030' : 'rgba(255, 48, 48, 0.12)';
      ctx.fillStyle = lit ? '#FF3030' : 'rgba(255, 48, 48, 0.12)';
      ctx.lineWidth = 1.6;
      if (lit) {
        ctx.shadowColor = 'rgba(255, 48, 48, 0.75)';
        ctx.shadowBlur = 12;
      }
      // Body + Head
      ctx.beginPath();
      ctx.ellipse(0, 2, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -6.5, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // 6 Legs
      [-3, 1.5, 6].forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(-5, ly);
        ctx.lineTo(-10, ly + (ly === -3 ? -2 : ly === 6 ? 2 : 0));
        ctx.moveTo(5, ly);
        ctx.lineTo(10, ly + (ly === -3 ? -2 : ly === 6 ? 2 : 0));
        ctx.stroke();
      });
      ctx.restore();
    }

    const smoke = [];
    const MAX_SMOKE = 110;
    let mx = w / 2, my = h / 2, cx = mx, cy = my;
    let lastSpawnX = mx, lastSpawnY = my;

    const onMouseMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (cursorInner) {
        cursorInner.style.left = `${mx}px`;
        cursorInner.style.top = `${my}px`;
      }
      const dx = mx - lastSpawnX;
      const dy = my - lastSpawnY;
      const dist = Math.hypot(dx, dy);
      if (dist >= 2 && smoke.length < MAX_SMOKE) {
        const steps = Math.min(5, Math.floor(dist / 6) + 1);
        for (let s = 1; s <= steps; s++) {
          if (smoke.length >= MAX_SMOKE) break;
          const t = s / steps;
          smoke.push({
            x: lastSpawnX + dx * t,
            y: lastSpawnY + dy * t,
            r: Math.random() * 8 + 7,
            vx: dx * 0.025 + (Math.random() - 0.5) * 0.55,
            vy: dy * 0.025 + (Math.random() - 0.5) * 0.55 - 0.32,
            alpha: 0.36 + Math.random() * 0.16
          });
        }
        lastSpawnX = mx;
        lastSpawnY = my;
      }
    };

    const onMouseDown = (e) => {
      for (let i = 0; i < 8; i++) {
        if (smoke.length >= MAX_SMOKE) break;
        const angle = (Math.PI * 2 * i) / 8;
        smoke.push({
          x: e.clientX,
          y: e.clientY,
          r: Math.random() * 3 + 2.5,
          vx: Math.cos(angle) * (Math.random() * 2.2 + 0.8),
          vy: Math.sin(angle) * (Math.random() * 2.2 + 0.8),
          alpha: 0.55
        });
      }
    };

    const onMouseOver = (e) => {
      if (e.target.closest('a, button, .bento-card, .project-card')) {
        document.body.classList.add('cursor-hover');
      } else {
        document.body.classList.remove('cursor-hover');
      }
    };

    const onTouchStart = (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      lastSpawnX = touch.clientX;
      lastSpawnY = touch.clientY;
      for (let i = 0; i < 6; i++) {
        if (smoke.length >= MAX_SMOKE) break;
        const angle = (Math.PI * 2 * i) / 6;
        smoke.push({
          x: touch.clientX,
          y: touch.clientY,
          r: Math.random() * 4 + 3,
          vx: Math.cos(angle) * (Math.random() * 1.8 + 0.6),
          vy: Math.sin(angle) * (Math.random() * 1.8 + 0.6),
          alpha: 0.45
        });
      }
    };

    const onTouchMove = (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      const tx = touch.clientX;
      const ty = touch.clientY;
      const dx = tx - lastSpawnX;
      const dy = ty - lastSpawnY;
      const dist = Math.hypot(dx, dy);
      if (dist >= 2 && smoke.length < MAX_SMOKE) {
        const steps = Math.min(4, Math.floor(dist / 8) + 1);
        for (let s = 1; s <= steps; s++) {
          if (smoke.length >= MAX_SMOKE) break;
          const t = s / steps;
          smoke.push({
            x: lastSpawnX + dx * t,
            y: lastSpawnY + dy * t,
            r: Math.random() * 8 + 7,
            vx: dx * 0.02 + (Math.random() - 0.5) * 0.45,
            vy: dy * 0.02 + (Math.random() - 0.5) * 0.45 - 0.28,
            alpha: 0.34 + Math.random() * 0.14
          });
        }
        lastSpawnX = tx;
        lastSpawnY = ty;
      }
    };

    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mousedown', onMouseDown, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });

    let rafId;
    const animate = () => {
      cx += (mx - cx) * 0.16;
      cy += (my - cy) * 0.16;
      if (cursorOuter) {
        cursorOuter.style.left = `${cx}px`;
        cursorOuter.style.top = `${cy}px`;
      }

      bgCtx.clearRect(0, 0, w, h);

      // Draw spotlight circle around cursor
      bgCtx.save();
      bgCtx.beginPath();
      bgCtx.arc(cx, cy, SPOTLIGHT_R, 0, Math.PI * 2);
      bgCtx.fillStyle = 'rgba(255, 48, 48, 0.04)';
      bgCtx.fill();
      bgCtx.setLineDash([4, 4]);
      bgCtx.strokeStyle = 'rgba(255, 48, 48, 0.38)';
      bgCtx.lineWidth = 1.2;
      bgCtx.stroke();
      bgCtx.restore();

      // Draw bugs (lit when inside spotlight)
      bugs.forEach((b) => {
        const dist = Math.hypot(b.x - cx, b.y - cy);
        drawBug(bgCtx, b.x, b.y, b.angle, dist <= SPOTLIGHT_R);
      });

      bgParticles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fillStyle = `rgba(255, 48, 48, ${p.a})`;
        bgCtx.fill();
      });

      fxCtx.clearRect(0, 0, w, h);
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.x += s.vx;
        s.y += s.vy;
        s.r += 0.5;
        s.alpha -= 0.0095;
        if (s.alpha <= 0) {
          smoke.splice(i, 1);
          continue;
        }
        const grad = fxCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        grad.addColorStop(0, `rgba(255, 48, 48, ${s.alpha})`);
        grad.addColorStop(1, 'rgba(255, 48, 48, 0)');
        fxCtx.beginPath();
        fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        fxCtx.fillStyle = grad;
        fxCtx.fill();
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <>
      <canvas ref={bgRef} id="bg-canvas" aria-hidden="true" />
      <canvas ref={fxRef} id="fx-canvas" aria-hidden="true" />
      <div ref={outerRef} className="cursor-outer" aria-hidden="true" />
      <div ref={innerRef} className="cursor-inner" aria-hidden="true" />
    </>
  );
}
