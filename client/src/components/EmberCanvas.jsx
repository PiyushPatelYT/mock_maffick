'use client';

import { useEffect, useRef } from 'react';

export default function EmberCanvas({ density = 46 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const embers = Array.from({ length: density }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.7,
      vy: -(Math.random() * 0.75 + 0.25),
      vx: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.65 + 0.25,
      hue: Math.random() > 0.4 ? 0 : 272, // pure crimson red & royal purple embers
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of embers) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.16;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 92%, 62%, ${p.alpha})`;
        ctx.shadowColor = `hsla(${p.hue}, 95%, 58%, 0.85)`;
        ctx.shadowBlur = 10;
        ctx.fill();
      }
      animId = requestAnimationFrame(tick);
    };

    tick();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}
