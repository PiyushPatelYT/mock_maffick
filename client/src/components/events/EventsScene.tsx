'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EVENTS_DATA } from '../../data/events';
import { useScrollProgress } from './useScrollProgress';
import EventModal from './EventModal';

const N = EVENTS_DATA.length;

function readCssVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const val = styles.getPropertyValue(name).trim();
  return val || fallback;
}

export default function EventsScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hint1Ref = useRef<HTMLDivElement>(null);
  const hint2Ref = useRef<HTMLDivElement>(null);
  const hint3Ref = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(-1);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [catFilter, setCatFilter] = useState('All Events');
  const [showAllGrid, setShowAllGrid] = useState(false);
  const [stageLabel, setStageLabel] = useState('STAGE 01 · THE ORBIT');
  const { step: stepScroll } = useScrollProgress(reducedMotion);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(rm);

    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    const mob = window.innerWidth < 720;
    const styles = getComputedStyle(document.documentElement);

    // Read theme palette and fonts dynamically from globals.css
    const stageLightStr = readCssVar(styles, '--stage-light', '#2A2420');
    const stageDarkStr = readCssVar(styles, '--stage-dark', '#14110F');
    const inkLightStr = readCssVar(styles, '--ink-on-light', '#E8DCC2');
    const inkDarkStr = readCssVar(styles, '--ink-on-dark', '#E8DCC2');
    const accentStr = readCssVar(styles, '--accent', '#B8923A');
    const headingFont = readCssVar(styles, '--font-got', 'Cinzel, Georgia, serif');

    const colLight = new THREE.Color(stageLightStr);
    const colDark = new THREE.Color(stageDarkStr);
    const colBg = new THREE.Color();
    const colInk0 = new THREE.Color(inkLightStr);
    const colInk1 = new THREE.Color(inkDarkStr);
    const colInk = new THREE.Color();
    const colAccent = new THREE.Color(accentStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(colLight.getHex(), 28, 125);

    const cam = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 400);
    const CO = new THREE.Vector3(0, 0, -125);

    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const sm = (a: number, b: number, x: number) => {
      const clamped = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return clamped * clamped * (3 - 2 * clamped);
    };
    const cl = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

    const RR = mob ? 14.5 : 16.5;
    const DZ = mob ? 40 : 36;
    const frames: THREE.Group[] = [];
    const photos: THREE.Mesh[] = [];
    const textures: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();

    // Deterministic layout positions for Stage 2 (Archive) and Stage 3 (Constellation)
    let sd = 5;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const pAr: THREE.Vector3[] = [];
    const qAr: THREE.Quaternion[] = [];
    const pCo: THREE.Vector3[] = [];
    const order = Array.from({ length: N }, (_, idx) => idx).sort(() => rnd() - 0.5);

    for (let i = 0; i < N; i++) {
      const k = order[i];
      const sg = k % 2 ? 1 : -1;
      const ax = sg * (3.8 + rnd() * (mob ? 5 : 9));
      const ay = (rnd() - 0.5) * 9;
      const az = -14 - (i / N) * 86 - rnd() * 3;
      pAr.push(V(ax, ay, az));
      qAr.push(
        new THREE.Quaternion().setFromEuler(
          new THREE.Euler((rnd() - 0.5) * 0.14, -sg * (0.35 + rnd() * 0.35), (rnd() - 0.5) * 0.2)
        )
      );

      const ph = Math.acos(1 - (2 * (i + 0.5)) / N);
      const th = Math.PI * (1 + Math.sqrt(5)) * i;
      const rr = mob ? 13 : 17;
      const p = V(
        Math.sin(ph) * Math.cos(th) * rr,
        Math.cos(ph) * rr * 0.9,
        Math.sin(ph) * Math.sin(th) * rr
      ).add(CO);
      pCo.push(p);
    }

    const planeGeo = new THREE.PlaneGeometry(2.4, 3.2);
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0xffffff });
      const ph = new THREE.Mesh(planeGeo, mat);
      ph.userData.i = i;
      g.add(ph);
      scene.add(g);
      frames.push(g);
      photos.push(ph);

      loader.load(EVENTS_DATA[i].image, (tex) => {
        tex.anisotropy = mob ? 2 : 4;
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.needsUpdate = true;
        textures.push(tex);
      });
    }

    // Constellation lines
    const pairs: Array<[number, number]> = [];
    for (let i = 0; i < N; i++) {
      pairs.push([-1, i]);
      const nearest = pCo
        .map((p, j) => [p.distanceTo(pCo[i]), j] as [number, number])
        .filter((a) => a[1] !== i)
        .sort((a, b) => a[0] - b[0])
        .slice(0, 2);
      nearest.forEach((a) => {
        if (a[1] > i) pairs.push([i, a[1]]);
      });
    }

    const lineGeo = new THREE.BufferGeometry();
    const lineArr = new Float32Array(pairs.length * 6);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(lineArr, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: colAccent,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    lines.frustumCulled = false;
    scene.add(lines);

    // Glowing centre sprite
    const glowTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(232,220,194,1)');
        g.addColorStop(0.35, 'rgba(184,146,58,0.55)');
        g.addColorStop(1, 'rgba(142,27,27,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
      }
      return new THREE.CanvasTexture(c);
    })();
    textures.push(glowTex);

    const coreMat = new THREE.SpriteMaterial({
      map: glowTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    const core = new THREE.Sprite(coreMat);
    core.position.copy(CO);
    scene.add(core);

    // Centre fest label sprite
    const labelTex = (() => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 96;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.font = `700 40px ${headingFont}`;
        ctx.fillStyle = inkDarkStr;
        ctx.textAlign = 'center';
        ctx.fillText('MAFFICK ’27', 256, 60);
      }
      return new THREE.CanvasTexture(c);
    })();
    textures.push(labelTex);

    const labelMat = new THREE.SpriteMaterial({
      map: labelTex,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    const lab = new THREE.Sprite(labelMat);
    lab.scale.set(8, 1.5, 1);
    lab.position.set(CO.x, CO.y - 3.2, CO.z);
    scene.add(lab);

    // Faint stars
    const SN = mob ? 220 : 500;
    const starGeo = new THREE.BufferGeometry();
    const starArr = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) {
      starArr[i * 3] = CO.x + (rnd() - 0.5) * 140;
      starArr[i * 3 + 1] = (rnd() - 0.5) * 80;
      starArr[i * 3 + 2] = CO.z + (rnd() - 0.5) * 140;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starArr, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.5,
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      color: colAccent,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Interaction state
    let spin = 0;
    let vel = 0;
    let az = 0.5;
    const hv = new Array(N).fill(0);
    const pm = { x: 0, y: 0 };
    const ptr = { x: 0, y: 0 };
    let dn: [number, number, number, number] | null = null;
    let hov = -1;
    let lastTime = performance.now();
    let spCurrent = 0;

    const rc = new THREE.Raycaster();
    const mp = new THREE.Vector2();
    const getPhase = () => (spCurrent < 0.24 ? 'A' : spCurrent < 0.7 ? 'B' : 'C');

    const pickAt = (clientX: number, clientY: number, isHover: boolean): number => {
      mp.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
      rc.setFromCamera(mp, cam);
      const hit = rc.intersectObjects(photos, false)[0];
      const idx = hit ? (hit.object.userData.i as number) : -1;
      if (isHover) {
        hov = idx;
        canvas.style.cursor = idx >= 0 ? 'pointer' : 'default';
      }
      return idx;
    };

    const onPointerDown = (e: PointerEvent) => {
      dn = [e.clientX, e.clientY, performance.now(), e.clientX];
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      ptr.x = e.clientX / window.innerWidth - 0.5;
      ptr.y = e.clientY / window.innerHeight - 0.5;
      if (dn) {
        const dx = e.clientX - dn[3];
        dn[3] = e.clientX;
        if (getPhase() === 'A') {
          spin += dx * 0.0055;
          vel = dx * 0.0055 * 30;
        } else if (getPhase() === 'C') {
          az -= dx * 0.006;
        }
      } else {
        pickAt(e.clientX, e.clientY, true);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (
        dn &&
        Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 7 &&
        performance.now() - dn[2] < 400
      ) {
        const idx = pickAt(e.clientX, e.clientY, false);
        if (idx >= 0) setActiveIndex(idx);
      }
      dn = null;
    };

    const onPointerLeave = () => {
      hov = -1;
    };

    const onResize = () => {
      if (!renderer) return;
      renderer.setSize(window.innerWidth, window.innerHeight);
      cam.aspect = window.innerWidth / window.innerHeight;
      cam.updateProjectionMatrix();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    const dm = new THREE.Object3D();
    const q = new THREE.Quaternion();
    const qa = new THREE.Quaternion();
    const e3 = new THREE.Euler();
    const ps = new THREE.Vector3();
    const look = new THREE.Vector3();
    const T3 = new THREE.Vector3();
    let rafId = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sState = stepScroll(dt);
      spCurrent = sState.progress;
      const p = sState.rawProgress;
      const sv = sState.deltaY;
      const t = now * 0.001;

      const t1 = sm(0.12, 0.3, spCurrent);
      const d = sm(0.42, 0.78, spCurrent);
      const t2 = sm(0.7, 0.92, spCurrent);
      const w = sm(0.2, 0.72, spCurrent);

      pm.x += (ptr.x - pm.x) * Math.min(1, dt * 4);
      pm.y += (ptr.y - pm.y) * Math.min(1, dt * 4);

      if (dn === null) {
        spin += sv * 0.0042 + vel * dt + (rm ? 0 : 0.012 * dt * (1 - sm(0.1, 0.2, spCurrent)));
      }
      if (spCurrent > 0.7) {
        az += sv * 0.0035;
      }
      vel *= Math.exp(-dt * 2.2);

      for (let i = 0; i < N; i++) {
        const g = frames[i];
        const a = (i / N) * 6.283 + spin;
        const rp = V(Math.cos(a) * RR, Math.sin(a * 3 + i) * 0.25, Math.sin(a) * RR);
        qa.setFromEuler(e3.set(0, Math.PI / 2 - a, 0));

        const k1 = sm(0, 1, cl(t1 * 1.6 - (i / N) * 0.6, 0, 1));
        const k2 = sm(0, 1, cl(t2 * 1.5 - (i / N) * 0.5, 0, 1));

        ps.copy(rp).lerp(pAr[i], k1);
        q.copy(qa).slerp(qAr[i], k1);
        ps.y += rm ? 0 : Math.sin(t * 0.35 + i * 1.7) * 0.22 * k1 * (1 - k2);

        T3.copy(pCo[i]);
        ps.lerp(T3, k2);
        dm.position.copy(pCo[i]);
        dm.lookAt(cam.position);
        q.slerp(dm.quaternion, k2);

        hv[i] += ((hov === i ? 1 : 0) - hv[i]) * Math.min(1, dt * 9);
        if (hv[i] > 0.002) {
          dm.position.copy(ps);
          dm.lookAt(cam.position);
          q.slerp(dm.quaternion, hv[i] * 0.85);
          T3.copy(cam.position).sub(ps).normalize();
          ps.addScaledVector(T3, (k2 > 0.5 ? 3 : 2.4) * hv[i]);
        }

        g.position.copy(ps);
        g.quaternion.copy(q);
        g.scale.setScalar((1 + 0.15 * k1 - 0.4 * k2) * (1 + 0.24 * hv[i]));
      }

      // Camera motion across the 3 stages
      const kk = sm(0.17, 0.34, spCurrent);
      const wz = DZ + (-100 - DZ) * w;
      const wy = 8 + (0.6 - 8) * sm(0.2, 0.4, spCurrent) - pm.y * 8 * (1 - kk);
      const wx =
        Math.sin(w * 9) * 1.1 * sm(0.3, 0.5, spCurrent) +
        (rm ? 0 : pm.x * (1.2 * sm(0.2, 0.4, spCurrent) + 2.5 * (1 - kk)));

      const ca = az + (rm ? 0 : t * 0.006);
      const CR = mob ? 58 : 48;

      cam.position.set(wx, wy, wz);
      look.set(wx * 0.3, (1 - kk) * -1.2 + kk * (-pm.y * 1.6), kk * (wz - 16));

      if (t2 > 0) {
        T3.set(CO.x + Math.sin(ca) * CR, 9, CO.z + Math.cos(ca) * CR);
        cam.position.lerp(T3, t2);
        look.lerp(CO, t2);
      }
      cam.lookAt(look);

      // Background, fog, and ink transitions
      colBg.copy(colLight).lerp(colDark, d);
      const bgHex = '#' + colBg.getHexString();
      if (bgRef.current) bgRef.current.style.background = bgHex;
      if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(colBg);

      colInk.copy(colInk0).lerp(colInk1, d);
      const inkHex = '#' + colInk.getHexString();
      if (headlineRef.current) {
        headlineRef.current.style.color = inkHex;
        headlineRef.current.style.opacity = String(1 - sm(0.04, 0.14, spCurrent));
        headlineRef.current.style.transform = `scale(${1 + sm(0, 0.14, spCurrent) * 0.15})`;
      }
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${p})`;
      }

      // Constellation lines + glow + stars
      for (let j = 0; j < pairs.length; j++) {
        const a = pairs[j][0];
        const b = pairs[j][1];
        const pa = a < 0 ? CO : frames[a].position;
        const pb = frames[b].position;
        lineArr.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], j * 6);
      }
      lineGeo.attributes.position.needsUpdate = true;
      lineMat.opacity = 0.65 * sm(0.76, 0.95, spCurrent);
      coreMat.opacity = sm(0.78, 0.95, spCurrent);
      core.scale.setScalar(7 + Math.sin(t * 2) * 0.6);
      labelMat.opacity = sm(0.82, 0.97, spCurrent);
      starMat.opacity = 0.85 * sm(0.74, 0.95, spCurrent);

      const phase = getPhase();
      const nextStageLabel =
        phase === 'A'
          ? 'STAGE 01 · THE ORBIT'
          : phase === 'B'
            ? 'STAGE 02 · THE ARCHIVE'
            : 'STAGE 03 · CONSTELLATION';
      setStageLabel((prev) => (prev === nextStageLabel ? prev : nextStageLabel));
      if (hint1Ref.current) {
        hint1Ref.current.textContent =
          phase === 'A' ? 'Drag to spin' : phase === 'B' ? 'Walk the archive' : 'Drag to orbit';
        hint1Ref.current.style.color = inkHex;
      }
      if (hint2Ref.current) {
        hint2Ref.current.textContent = phase === 'A' ? 'Click a frame to open' : '';
        hint2Ref.current.style.color = inkHex;
      }
      if (hint3Ref.current) {
        hint3Ref.current.textContent = spCurrent > 0.93 ? 'Click any frame' : 'Scroll to continue ↓';
        hint3Ref.current.style.color = inkHex;
      }

      renderer?.render(scene, cam);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);

      planeGeo.dispose();
      lineGeo.dispose();
      starGeo.dispose();
      lineMat.dispose();
      coreMat.dispose();
      labelMat.dispose();
      starMat.dispose();
      photos.forEach((ph) => {
        if (Array.isArray(ph.material)) ph.material.forEach((m) => m.dispose());
        else ph.material.dispose();
      });
      textures.forEach((t) => t.dispose());
      renderer?.dispose();
    };
  }, [reducedMotion, stepScroll]);

  const categories = ['All Events', ...Array.from(new Set(EVENTS_DATA.map((e) => e.category)))];
  const filteredEvents = EVENTS_DATA.map((ev, idx) => ({ ev, idx })).filter(
    ({ ev }) => catFilter === 'All Events' || ev.category === catFilter
  );
  const featuredItem = filteredEvents[0];
  const rightBentoItems = filteredEvents.slice(1, 5);
  const extraItems = showAllGrid ? filteredEvents.slice(5) : [];

  const renderEventCard = (ev: (typeof EVENTS_DATA)[number], idx: number, isFeatured: boolean) => (
    <article key={`${ev.title}-${idx}`} className={`kingdom-card${isFeatured ? ' is-featured' : ''}`}>
      <img src={ev.image} alt={ev.title} className="kingdom-card-bg" loading="lazy" />
      <div className="kingdom-card-scrim" aria-hidden="true" />
      <div className="kingdom-card-content">
        <div>
          <span
            style={{
              display: 'inline-block',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--text)',
              background: isFeatured ? 'var(--primary)' : 'var(--raised)',
              border: '1px solid var(--gold)',
              borderRadius: '2px',
              padding: '4px 10px',
              marginBottom: isFeatured ? '1.25rem' : '0.85rem',
            }}
          >
            {ev.category}
          </span>

          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: isFeatured ? 'clamp(1.75rem, 2.8vw, 2.45rem)' : '1.35rem',
              fontWeight: 600,
              lineHeight: 1.15,
              color: 'var(--text)',
              marginBottom: '0.6rem',
            }}
          >
            {ev.title}
          </h3>

          <p
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: isFeatured ? '0.98rem' : '0.88rem',
              lineHeight: 1.55,
              color: 'var(--muted)',
              display: '-webkit-box',
              WebkitLineClamp: isFeatured ? 3 : 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {ev.description}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'grid', gap: '0.2rem' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.08em',
                color: 'var(--gold)',
              }}
            >
              {ev.day} · {ev.time}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.06em',
                color: 'var(--muted)',
              }}
            >
              {ev.venue}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="btn-crimson"
            style={{
              padding: '0.52rem 1rem',
              fontSize: '0.72rem',
              letterSpacing: '0.12em',
            }}
          >
            View Event →
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <>
      <div style={{ minHeight: webglFailed ? 'auto' : '110vh', position: 'relative' }}>
        {/* Stage background with uploaded King's Landing image */}
        <div
          ref={bgRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--stage-light)',
            zIndex: 0,
            overflow: 'hidden',
          }}
        >
          <img
            src="/events/events-bg.jpg"
            alt=""
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
              pointerEvents: 'none',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(ellipse 80% 70% at 50% 46%, rgba(8, 6, 5, 0.12) 0%, rgba(8, 6, 5, 0.28) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>

      {/* Scroll progress bar */}
      <div
        ref={progressRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: '76px',
          left: 0,
          height: '3px',
          width: '100%',
          background: 'var(--accent-strong)',
          transformOrigin: '0 0',
          transform: 'scaleX(0)',
          zIndex: 45,
        }}
      />

      {/* Three.js Canvas */}
      {!webglFailed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
            touchAction: 'pan-y',
            zIndex: 1,
          }}
        />
      )}

      {/* Events HUD Bar (Stage Indicator + Browse All 30 Events Button) */}
      {!webglFailed && (
        <div
          style={{
            position: 'fixed',
            top: '90px',
            left: '4vw',
            right: '4vw',
            zIndex: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pointerEvents: 'none',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              pointerEvents: 'auto',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.16em',
              color: 'var(--gold)',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '2px',
              padding: '6px 12px',
            }}
          >
            {stageLabel} · 30 EVENTS
          </span>

          <button
            type="button"
            onClick={() =>
              document
                .getElementById('events-directory')
                ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
            }
            style={{
              pointerEvents: 'auto',
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--text)',
              background: 'var(--surface)',
              border: '1px solid var(--gold)',
              borderRadius: '2px',
              padding: '7px 14px',
              cursor: 'pointer',
            }}
          >
            VIEW DIRECTORY ↓
          </button>
        </div>
      )}

      {/* Center Orbit Headline */}
      <div
        ref={headlineRef}
        style={{
          position: webglFailed ? 'relative' : 'fixed',
          inset: webglFailed ? undefined : 0,
          display: 'grid',
          placeContent: 'center',
          paddingTop: webglFailed ? '7rem' : undefined,
          paddingBottom: webglFailed ? '2rem' : '9vh',
          textAlign: 'center',
          pointerEvents: 'none',
          zIndex: 2,
          color: 'var(--ink-on-light)',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontWeight: 500,
            fontSize: 'clamp(40px, 8.4vw, 112px)',
            lineHeight: 1.02,
            letterSpacing: '-0.025em',
          }}
        >
          Every event,
          <br />
          <em style={{ fontStyle: 'italic' }}>one orbit.</em>
        </h1>
        <p
          style={{
            fontFamily: 'var(--font-got)',
            fontWeight: 700,
            fontSize: '11px',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            maxWidth: '300px',
            margin: '14px auto 0',
            lineHeight: 1.7,
            color: 'var(--accent)',
          }}
        >
          Three days · competitions &amp; performances · MANIT Bhopal
        </p>
      </div>

      {/* Bottom Corner Hints */}
      {!webglFailed && (
        <>
          <div
            ref={hint1Ref}
            style={{
              position: 'fixed',
              bottom: '16px',
              left: '4vw',
              zIndex: 3,
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            Drag to spin
          </div>
          <div
            ref={hint2Ref}
            style={{
              position: 'fixed',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 3,
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            Click a frame to open
          </div>
          <div
            ref={hint3Ref}
            style={{
              position: 'fixed',
              bottom: '16px',
              right: '4vw',
              zIndex: 3,
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            Scroll to continue ↓
          </div>
        </>
      )}

      {/* Accessible Hidden Event List (visible fallback if WebGL is unavailable) */}
      <ol
        style={
          webglFailed
            ? {
                position: 'relative',
                zIndex: 2,
                padding: '1rem 6vw 4rem',
                listStyle: 'none',
                display: 'grid',
                gap: '0.75rem',
                maxWidth: '720px',
                marginInline: 'auto',
              }
            : {
                position: 'absolute',
                left: '-9999px',
                width: '1px',
                height: '1px',
                overflow: 'hidden',
              }
        }
      >
        {EVENTS_DATA.map((ev, i) => (
          <li key={ev.title}>
            <button
              type="button"
              onClick={() => setActiveIndex(i)}
              style={
                webglFailed
                  ? {
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.9rem 1.1rem',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '2px',
                      color: 'var(--text)',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.05rem',
                      cursor: 'pointer',
                    }
                  : undefined
              }
            >
              {ev.title}, {ev.category}, {ev.day}, {ev.time}
            </button>
          </li>
        ))}
      </ol>

      {/* All Event Directory below the 3D Orbit */}
      </div>

      <section
        id="events-directory"
        aria-labelledby="kingdom-events-heading"
        style={{
          position: 'relative',
          zIndex: 15,
          background: 'var(--bg)',
          borderTop: '1px solid var(--border)',
          padding: 'clamp(4rem, 7vw, 6rem) 5vw',
          overflow: 'hidden',
        }}
      >
        <img
          src="/events/directory-bg.jpg"
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: 0.28,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(20, 17, 15, 0.8)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: '1280px', marginInline: 'auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
            <h2
              id="kingdom-events-heading"
              className="section-h2"
              style={{ marginBottom: '0.5rem' }}
            >
              THE KINGDOM’S <span style={{ color: 'var(--gold)' }}>EVENTS</span>
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.1rem',
                color: 'var(--muted)',
                letterSpacing: '0.03em',
              }}
            >
              Discover. Participate. Celebrate.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="kingdom-tabs" role="tablist" aria-label="Filter events by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={catFilter === cat}
                onClick={() => {
                  setCatFilter(cat);
                  setShowAllGrid(false);
                }}
                className={`kingdom-tab${catFilter === cat ? ' is-active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* 5-Card Bento Grid */}
          {featuredItem && (
            <div className="kingdom-bento">
              {renderEventCard(featuredItem.ev, featuredItem.idx, true)}
              <div className="kingdom-bento-right">
                {rightBentoItems.map(({ ev, idx }) => renderEventCard(ev, idx, false))}
              </div>
            </div>
          )}

          {/* Expanded Remaining Events Grid */}
          {extraItems.length > 0 && (
            <div className="grid-3" style={{ marginTop: '1.5rem' }}>
              {extraItems.map(({ ev, idx }) => renderEventCard(ev, idx, false))}
            </div>
          )}

          {/* Bottom Strip */}
          <div className="kingdom-footer-bar">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 1.15rem',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '2px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--muted)',
                }}
              >
                Total Events
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-got)',
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  color: 'var(--gold)',
                }}
              >
                {filteredEvents.length}
              </span>
            </div>

            <div
              style={{
                flex: '1 1 220px',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span
                style={{
                  fontFamily: 'var(--font-got)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.26em',
                  color: 'var(--gold)',
                  whiteSpace: 'nowrap',
                }}
              >
                THREE DAYS. ONE KINGDOM.
              </span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>

            {filteredEvents.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllGrid((v) => !v)}
                className="btn-glass"
                style={{ padding: '0.7rem 1.35rem', fontSize: '0.75rem' }}
              >
                {showAllGrid ? 'Show Less ↑' : `View All ${filteredEvents.length} Events →`}
              </button>
            )}
          </div>
        </div>
      </section>

      <EventModal
        events={EVENTS_DATA}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(-1)}
        onSelect={setActiveIndex}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
