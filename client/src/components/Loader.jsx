'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

let hasPlayedThisOpen = false;

export default function Loader() {
  const cvRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [unmounted, setUnmounted] = useState(false);
  const [showTitle, setShowTitle] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (RM || hasPlayedThisOpen) {
      setUnmounted(true);
      return;
    }

    const cv = cvRef.current;
    if (!cv) return;
    const x = cv.getContext('2d');

    // Background music for loading screen
    let bgAudio = null;
    let audioUnlocked = false;
    try {
      bgAudio = new Audio('/audio/loader-music.mp3');
      bgAudio.preload = 'auto';
      bgAudio.volume = 0.45;
      bgAudio.loop = false;
    } catch {
      bgAudio = null;
    }

    const tryPlayMusic = () => {
      if (!bgAudio || audioUnlocked) return;
      bgAudio
        .play()
        .then(() => {
          audioUnlocked = true;
        })
        .catch(() => {
          // Autoplay blocked by browser policy; unlock on first user interaction while loader is active
        });
    };

    const onGesture = () => {
      if (run) tryPlayMusic();
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });

    let rd = 0;
    let started = false;
    const BG = new Image();
    const SPR = new Image();

    const DUR = 5000;
    let W, H, sc, ox, oy;
    const IW = 1920;
    const IH = 1080;
    let t0 = 0;
    let run = false;
    let speedNow = 0;
    let rafId = 0;
    let fadeTimer = null;
    let titleShown = false;

    function size() {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = window.innerWidth * d;
      cv.height = window.innerHeight * d;
      W = cv.width;
      H = cv.height;
      sc = Math.max(W / IW, H / IH);
      ox = (W - IW * sc) / 2;
      oy = (H - IH * sc) / 2;
    }
    window.addEventListener('resize', size);

    function pos(t) {
      const u = Math.min(1, t / 5);
      speedNow = (1.02 * (0.75 + 0.5 * u)) / 5;
      return (0.1 + 1.02 * (0.75 * u + 0.25 * u * u)) * IW;
    }

    const ez = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

    function drawBG(t) {
      x.imageSmoothingEnabled = true;
      const s = t / DUR;
      x.drawImage(BG, 0, 0, IW, IH * 0.52, -s * 7 - 3, 0, IW + 10, IH * 0.52);
      x.drawImage(BG, 0, IH * 0.52, IW, IH * 0.24, 0, IH * 0.52, IW, IH * 0.24);
      const y0 = IH * 0.76;
      const sh = 4;
      for (let y = y0; y < IH; y += sh) {
        x.drawImage(BG, 0, y, IW, sh, Math.sin(t * 0.006 + y * 0.07) * 2.2 - 2, y, IW + 4, sh);
      }
    }

    const CA = document.createElement('canvas');
    const CB = document.createElement('canvas');
    CA.width = CB.width = 1920;
    CA.height = CB.height = 1080;

    function mk() {
      let sd = 11;
      const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const limb = (q, lx, ly, a1, l1, a2, l2, w) => {
        q.lineWidth = w;
        q.beginPath();
        q.moveTo(lx, ly);
        const kx = lx + Math.cos(a1) * l1;
        const ky = ly + Math.sin(a1) * l1;
        q.lineTo(kx, ky);
        q.lineTo(kx + Math.cos(a2) * l2, ky + Math.sin(a2) * l2);
        q.stroke();
      };
      const pass = (q, fn, d) => {
        const fog = (1 - d) * 0.5;
        const mix = (c, f) => Math.round(c + (f - c) * fog);
        const dark = 'rgb(' + mix(12, 70) + ',' + mix(7, 44) + ',' + mix(13, 58) + ')';
        q.lineCap = q.lineJoin = 'round';
        q.save();
        q.translate(-0.9, -1.3);
        q.fillStyle = q.strokeStyle = 'rgba(255,140,80,' + (0.2 + 0.12 * d) + ')';
        fn(q, 0);
        q.restore();
        q.fillStyle = q.strokeStyle = dark;
        fn(q, 1);
      };
      function man(q, o) {
        if (o.cl) {
          q.fillStyle = o.cl;
          q.beginPath();
          q.moveTo(8, -6);
          q.lineTo(-30, -13 + o.r1 * 12);
          q.lineTo(-36, 5);
          q.lineTo(8, 6);
          q.fill();
        }
        q.lineWidth = 13;
        q.beginPath();
        q.moveTo(-12, 0);
        q.lineTo(13, -1);
        q.stroke();
        q.beginPath();
        q.arc(24, -1, 5.6, 0, 7);
        q.fill();
        q.beginPath();
        q.arc(24, -2.5, 6.4, Math.PI, 0);
        q.fill();
        const a = o.a;
        limb(q, -12, 3, Math.PI + a[0], 17, Math.PI + a[1], 17, 6.2);
        limb(q, -12, -3, Math.PI + a[2], 17, Math.PI + a[3], 16, 6);
        limb(q, 12, -3, a[4], 11, a[5], 11, 4.6);
        limb(q, 12, 3, a[6], 11, a[7], 10, 4.6);
      }
      function horseD(q) {
        q.beginPath();
        q.ellipse(0, 0, 58, 20, 0, 0, 7);
        q.fill();
        q.lineWidth = 7;
        limb(q, -34, 8, -1.9, 26, -2.2, 22, 7);
        limb(q, -14, 10, -1.5, 28, -1.2, 22, 7);
        limb(q, 30, 8, -1.2, 26, -0.7, 22, 7);
        limb(q, 44, 4, -0.5, 24, -0.2, 22, 6.5);
        q.beginPath();
        q.moveTo(44, -8);
        q.lineTo(80, -2);
        q.lineTo(92, 12);
        q.lineTo(70, 16);
        q.lineTo(48, 10);
        q.fill();
        q.lineWidth = 9;
        q.beginPath();
        q.moveTo(-56, -4);
        q.quadraticCurveTo(-82, 10, -100, 6);
        q.stroke();
      }
      const shield = (q) => {
        q.beginPath();
        q.ellipse(0, 0, 15, 10, 0.2, 0, 7);
        q.fill();
      };
      const spear = (q) => {
        q.lineWidth = 2.4;
        q.beginPath();
        q.moveTo(-6, 0);
        q.lineTo(-58, -14);
        q.stroke();
        q.beginPath();
        q.moveTo(-58, -14);
        q.lineTo(-68, -17);
        q.lineTo(-58, -10);
        q.fill();
      };
      const upSpear = (q) => {
        q.lineWidth = 2.4;
        q.beginPath();
        q.moveTo(0, 0);
        q.lineTo(-7, -78);
        q.stroke();
        q.beginPath();
        q.moveTo(-7, -78);
        q.lineTo(-4, -90);
        q.lineTo(-1, -78);
        q.fill();
      };
      const sword = (q) => {
        q.lineWidth = 3;
        q.beginPath();
        q.moveTo(0, 0);
        q.lineTo(0, -36);
        q.moveTo(-8, -30);
        q.lineTo(8, -30);
        q.stroke();
      };
      const arrows = (q) => {
        q.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) {
          q.beginPath();
          q.moveTo(i * 5, 0);
          q.lineTo(i * 5 - 9 + i * 2, -30 - i * 3);
          q.stroke();
        }
      };
      const banner = (q, e) => {
        q.lineWidth = 2.6;
        q.beginPath();
        q.moveTo(0, 0);
        q.lineTo(-18, -70);
        q.stroke();
        if (e) {
          q.fillStyle = '#2d0c16';
          q.beginPath();
          q.moveTo(-17, -68);
          q.lineTo(-52, -60);
          q.lineTo(-44, -50);
          q.lineTo(-50, -40);
          q.lineTo(-24, -44);
          q.fill();
        }
      };
      const items = [];
      const add = (t, n, fn) => {
        for (let i = 0; i < n; i++) {
          const d = Math.pow(R(), 1.15);
          const y = IH * (0.55 + d * 0.2);
          items.push({
            t,
            x: R() * IW,
            y,
            d,
            s: (0.3 + 0.52 * d) * (0.9 + 0.3 * R()) * (t === 'h' ? 0.75 : 1),
            rot: (R() - 0.5) * 0.3,
            fl: R() < 0.5 ? -1 : 1,
            o: fn && fn(),
          });
        }
      };
      add('m', 210, () => ({
        r1: R(),
        cl: R() < 0.3 ? (R() < 0.5 ? '#2a0d14' : '#171024') : null,
        a: [...Array(8)].map((_, i) => (R() - 0.5) * (i < 4 ? 0.9 : 2.6)),
      }));
      add('h', 7);
      add('sh', 34);
      add('sp', 36);
      add('us', 16);
      add('sw', 14);
      add('ar', 26);
      add('bn', 6, () => R() < 0.6);
      items
        .sort((p, q) => p.y - q.y)
        .forEach((o) => {
          const q = (o.y < IH * 0.6 ? CA : CB).getContext('2d');
          q.save();
          q.translate(o.x, o.y);
          q.save();
          q.scale(1, 0.2);
          const sg = q.createRadialGradient(0, 0, 0, 0, 0, (o.t === 'h' ? 95 : 48) * o.s);
          sg.addColorStop(0, 'rgba(4,2,5,.6)');
          sg.addColorStop(1, 'rgba(4,2,5,0)');
          q.fillStyle = sg;
          q.beginPath();
          q.arc(0, 0, (o.t === 'h' ? 95 : 48) * o.s, 0, 7);
          q.fill();
          q.restore();
          q.rotate(o.rot);
          q.scale(o.s * o.fl, o.s);
          const f = {
            m: (qq) => man(qq, o.o),
            h: horseD,
            sh: shield,
            sp: spear,
            us: upSpear,
            sw: sword,
            ar: arrows,
            bn: (qq) => banner(qq, o.o),
          }[o.t];
          pass(q, (qq) => { f(qq); }, o.d, o.fl);
          q.restore();
        });
    }
    mk();

    let parts = [];
    let lastT = 0;
    let acc = 0;
    let gacc = 0;
    let eacc = 0;
    const terr = (px) => {
      const u = px / IW;
      return IH * (0.592 + 0.018 * Math.sin(u * 5.2 + 0.7) + 0.006 * Math.sin(u * 15 + 1.3));
    };

    function finishLoader() {
      run = false;
      hasPlayedThisOpen = true;
      setFadingOut(true);
      if (bgAudio) {
        bgAudio.pause();
        bgAudio.currentTime = 0;
      }
      fadeTimer = setTimeout(() => {
        setUnmounted(true);
      }, 420);
    }

    function frame(now) {
      if (!run) return;
      const t = Math.min(DUR, now - t0);
      const f = Math.floor((t / 1000) * 16);
      const dt = Math.max(0, Math.min(0.05, (t - lastT) / 1000));
      lastT = t;

      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, W, H);
      const hx = pos(t / 1000);
      const gy = terr(hx);
      const wz = ez(Math.min(1, Math.max(0, (t / 1000 - 1.2) / 3.4)));
      const z = 2.4 + (1 - 2.4) * wz;
      const fw = 1 - wz;
      let cx = (hx + IW * 0.05) * fw + IW * 0.5 * wz;
      let cy = (gy - 70) * fw + IH * 0.5 * wz;
      const vw = W / (2 * sc * z);
      const vh = H / (2 * sc * z);
      cx = vw * 2 >= IW ? IW / 2 : Math.min(IW - vw, Math.max(vw, cx));
      cy = vh * 2 >= IH ? IH / 2 : Math.min(IH - vh, Math.max(vh, cy));
      const shk = fw * 1.3;
      const tx = W / 2 - cx * sc * z + Math.sin(t * 0.031) * shk;
      const ty = H / 2 - cy * sc * z + Math.cos(t * 0.047) * shk;
      x.setTransform(sc * z, 0, 0, sc * z, tx, ty);

      drawBG(t);
      x.drawImage(CA, 0, 0);

      const sp = Math.abs(speedNow) * 3.5;
      const ang = Math.atan((terr(hx + 10) - terr(hx - 10)) / 20) * 0.9;
      const k = (IW * 0.16) / 520 * (1 + ((gy - IH * 0.592) / IH) * 2.6);
      const FW = 520;
      const FH = 300;
      const idx = f % 12;
      const sx = (idx % 4) * FW;
      const sy = Math.floor(idx / 4) * FH;
      const sp1 = (c) => c.drawImage(SPR, sx, sy, FW, FH, -0.45 * FW, -FH, FW, FH);

      for (let i = 0; i < 6; i++) {
        const hy = IH * (0.5 + 0.03 * i);
        const w = IW * (0.35 + 0.05 * i);
        const hxp = (((i * 0.29 + 1 - t * 0.00018 * (1 + i * 0.2)) % 1.3) * IW) - w * 0.3;
        const g = x.createLinearGradient(hxp, 0, hxp + w, 0);
        g.addColorStop(0, 'rgba(210,170,140,0)');
        g.addColorStop(0.5, 'rgba(210,170,140,.07)');
        g.addColorStop(1, 'rgba(210,170,140,0)');
        x.fillStyle = g;
        x.fillRect(hxp, hy, w, IH * 0.018);
      }

      x.save();
      x.translate(hx - 6 * k, gy + 5);
      x.scale(1, 0.16);
      const sg = x.createRadialGradient(0, 0, 0, 0, 0, 95 * k);
      sg.addColorStop(0, 'rgba(8,3,8,.55)');
      sg.addColorStop(1, 'rgba(8,3,8,0)');
      x.fillStyle = sg;
      x.beginPath();
      x.arc(0, 0, 95 * k, 0, 7);
      x.fill();
      x.restore();

      if (t < DUR - 250 && hx > -IW * 0.05 && hx < IW * 1.02) {
        acc += dt * (55 + sp * 60);
        gacc += dt * (90 + sp * 90);
        while (acc > 1) {
          acc--;
          parts.push({
            d: 1,
            x: hx - 70 * k + Math.random() * 90 * k,
            y: gy + 2 - Math.random() * 6,
            vx: -25 - Math.random() * 70,
            vy: -(18 + Math.random() * 80),
            r: 3 + Math.random() * 5 * k,
            gr: 16 + Math.random() * 22,
            l: 0,
            life: 0.9 + Math.random() * 0.9,
          });
        }
        while (gacc > 1) {
          gacc--;
          parts.push({
            d: 0,
            x: hx - 40 * k + Math.random() * 80 * k,
            y: gy - Math.random() * 8,
            vx: -(220 + Math.random() * 380),
            vy: -(Math.random() * 70),
            r: 1 + Math.random() * 1.5,
            l: 0,
            life: 0.35 + Math.random() * 0.25,
          });
        }
      }

      parts = parts.filter((p) => (p.l += dt) < p.life);
      if (parts.length > 700) parts.splice(0, parts.length - 700);
      parts.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.d === 1) {
          p.vy += 14 * dt;
          p.vx *= 0.985;
          p.r += p.gr * dt;
          const a = 0.3 * (1 - p.l / p.life);
          const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, 'rgba(176,134,98,' + a + ')');
          g.addColorStop(1, 'rgba(150,108,80,0)');
          x.fillStyle = g;
          x.beginPath();
          x.arc(p.x, p.y, p.r, 0, 7);
          x.fill();
        }
      });

      eacc += dt * 9;
      while (eacc > 1) {
        eacc--;
        parts.push({
          d: 2,
          x: Math.random() * IW,
          y: IH * (0.54 + Math.random() * 0.2),
          vx: -8 - Math.random() * 20,
          vy: -(14 + Math.random() * 30),
          r: 1 + Math.random() * 1.6,
          l: 0,
          life: 2 + Math.random() * 2,
        });
      }

      x.save();
      x.beginPath();
      x.rect(0, IH * 0.76, IW, IH * 0.24);
      x.clip();
      x.filter = 'blur(6px)';
      x.globalAlpha = 0.42;
      x.translate(hx, IH * 0.765 * 2 - gy);
      x.rotate(-ang);
      x.scale(k, -k);
      sp1(x);
      x.restore();

      x.save();
      x.translate(hx, gy + 6);
      x.rotate(ang);
      x.scale(k, k);
      sp1(x);
      x.restore();

      for (let i = 0; i < 3; i++) {
        const my = IH * (0.585 + 0.06 * i);
        const mw = IW * 0.9;
        const mx = ((i * 0.4 - t * 0.00004 * (1 + i * 0.5)) % 1.4) * IW;
        const g = x.createLinearGradient(mx, 0, mx + mw, 0);
        g.addColorStop(0, 'rgba(140,80,80,0)');
        g.addColorStop(0.5, 'rgba(150,90,90,.09)');
        g.addColorStop(1, 'rgba(140,80,80,0)');
        x.fillStyle = g;
        x.fillRect(mx, my, mw, IH * 0.05);
      }

      x.drawImage(CB, 0, 0);
      x.globalCompositeOperation = 'lighter';
      parts.forEach((p) => {
        if (p.d === 2) {
          const a = Math.sin((p.l / p.life) * Math.PI) * (0.55 + 0.4 * Math.sin(t * 0.02 + p.x));
          x.fillStyle = 'rgba(255,140,60,' + a + ')';
          x.beginPath();
          x.arc(p.x, p.y, p.r, 0, 7);
          x.fill();
        }
      });
      x.globalCompositeOperation = 'source-over';

      x.lineCap = 'round';
      parts.forEach((p) => {
        if (!p.d) {
          x.strokeStyle = 'rgba(205,165,120,' + 0.5 * (1 - p.l / p.life) + ')';
          x.lineWidth = p.r;
          x.beginPath();
          x.moveTo(p.x, p.y);
          x.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02);
          x.stroke();
        }
      });

      x.setTransform(1, 0, 0, 1, 0, 0);
      const g = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(5,3,15,.6)');
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);

      if (t >= 3200 && !titleShown) {
        titleShown = true;
        setShowTitle(true);
      }

      if (t < DUR) {
        rafId = requestAnimationFrame(frame);
      } else {
        finishLoader();
      }
    }

    function start() {
      size();
      parts = [];
      lastT = 0;
      acc = 0;
      gacc = 0;
      eacc = 0;
      run = true;
      t0 = performance.now();
      tryPlayMusic();
      rafId = requestAnimationFrame(frame);
    }

    const go = () => {
      if (started) return;
      if (++rd >= 2) {
        started = true;
        start();
      }
    };

    BG.onload = go;
    SPR.onload = go;
    BG.onerror = go;
    SPR.onerror = go;
    BG.src = '/assets/bg.jpg';
    SPR.src = '/assets/sprite.webp';

    if (BG.complete && SPR.complete && !started) {
      started = true;
      start();
    }

    return () => {
      run = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (fadeTimer) clearTimeout(fadeTimer);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      BG.onload = null;
      SPR.onload = null;
      BG.onerror = null;
      SPR.onerror = null;
      if (bgAudio) {
        bgAudio.pause();
        bgAudio.currentTime = 0;
      }
    };
  }, [mounted]);

  if (!mounted || unmounted) return null;

  return createPortal(
    <div
      id="ld"
      aria-hidden={fadingOut}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'var(--bg)',
        opacity: fadingOut ? 0 : 1,
        pointerEvents: fadingOut ? 'none' : 'auto',
        transition: 'opacity 0.4s ease',
      }}
    >
      <canvas
        ref={cvRef}
        id="cv"
        aria-label="Loading animation of a warrior galloping across a battlefield"
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '24%',
          left: '50%',
          transform: showTitle ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -42%) scale(0.95)',
          opacity: showTitle ? 1 : 0,
          transition: 'opacity 0.75s ease, transform 0.85s ease',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'center',
          gap: '0.65rem',
          whiteSpace: 'nowrap',
          zIndex: 2,
        }}
      >
        <span className="hero-main">MAFFICK</span>
        <span className="hero-year">’27</span>
      </div>
    </div>,
    document.body
  );
}
