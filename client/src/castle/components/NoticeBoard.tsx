"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useAppStore } from "@/castle/store";
import { TIMELINE_DAYS, TIMELINE_EVENTS, type TimelineEvent } from "@/data/timeline";

const BOARD_XZ: [number, number] = [-12, 16];
const BOARD_SCALE = 5.0;
const HILL_SCALE = new THREE.Vector3(131.333, 95.653, 131.333);
const HILL_POSITION = new THREE.Vector3(-1.637, -89.253, 0.168);

const SLOT_TILTS = [-0.028, 0.022, -0.016, 0.026, -0.021, 0.017];
const SLOT_POSITIONS: [number, number, number][] = [
  [-0.76, 0.25, 0.045],
  [0.0, 0.25, 0.048],
  [0.76, 0.25, 0.045],
  [-0.76, -0.34, 0.047],
  [0.0, -0.34, 0.045],
  [0.76, -0.34, 0.048],
];

function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#7a5844";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 48; i++) {
    const y = (i / 48) * 256;
    ctx.fillStyle = i % 2 === 0 ? "rgba(56, 36, 25, 0.18)" : "rgba(154, 118, 92, 0.14)";
    ctx.fillRect(0, y, 256, 3 + (i % 4));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, "rgba(38, 25, 19, 0.52)");
  grad.addColorStop(0.55, "rgba(38, 25, 19, 0.22)");
  grad.addColorStop(1, "rgba(38, 25, 19, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createDayHeaderTexture(day: number): THREE.CanvasTexture {
  const meta = TIMELINE_DAYS.find((d) => d.day === day) ?? TIMELINE_DAYS[0];
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  // Cream parchment base
  ctx.fillStyle = "#f4ead8";
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle parchment border
  ctx.strokeStyle = "#d5c1a5";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 988, 604);

  // Subtle rose-brown rule below header
  ctx.fillStyle = "#8a6258";
  ctx.fillRect(54, 124, 916, 3);

  // Header text: "DAY 01 · THE GATES OPEN"
  ctx.fillStyle = "#6e4b43";
  ctx.font = "700 24px Georgia, serif";
  ctx.textBaseline = "middle";
  ctx.fillText(`${meta.label}  ·  ${meta.name.toUpperCase()}`, 56, 68);

  // Small touch of castle-flag red dot
  ctx.fillStyle = "#a83834";
  ctx.beginPath();
  ctx.arc(954, 68, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function categoryGlyph(category: string): string {
  const c = category.toLowerCase();
  if (c.includes("ceremony")) return "⚑";
  if (c.includes("drama")) return "✦";
  if (c.includes("music")) return "♪";
  return "◈";
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(" ");
  let line = "";
  let lineIndex = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineIndex * lineHeight);
      line = words[i];
      lineIndex++;
      if (lineIndex >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (lineIndex < maxLines && line) {
    ctx.fillText(line, x, y + lineIndex * lineHeight);
  }
}

function drawSlotTexture(canvas: HTMLCanvasElement, ev: TimelineEvent) {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;
  const isTba = ev.title.toLowerCase().includes("announced");

  // Card parchment background
  ctx.fillStyle = isTba ? "#efe3cf" : "#fbf4e8";
  ctx.fillRect(0, 0, w, h);

  // Thin warm wood border
  ctx.strokeStyle = isTba ? "#cbb69a" : "#b89b7e";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  // Small icon badge
  ctx.fillStyle = isTba ? "#9b8175" : "#a83834";
  ctx.beginPath();
  ctx.arc(46, 50, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fbf4e8";
  ctx.font = "700 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(categoryGlyph(ev.category), 46, 51);

  // Time pill text
  ctx.textAlign = "left";
  ctx.fillStyle = "#7d5852";
  ctx.font = "700 20px Georgia, serif";
  ctx.fillText(ev.time.toUpperCase(), 78, 51);

  // Event title
  ctx.fillStyle = isTba ? "#7e6b5e" : "#442c24";
  ctx.font = isTba ? "italic 24px Georgia, serif" : "700 26px Georgia, serif";
  wrapText(ctx, ev.title, 28, 110, w - 56, 32, 3);

  // Venue footer
  ctx.fillStyle = "#8a6d5d";
  ctx.font = "500 18px Georgia, serif";
  ctx.fillText(ev.venue, 28, h - 34);
}

export default function NoticeBoard() {
  const { camera, size } = useThree();
  const hillMesh = useAppStore((state) => state.hillMesh);
  const mode = useAppStore((state) => state.mode);
  const activeDay = useAppStore((state) => state.activeDay);
  const hoveredSlot = useAppStore((state) => state.hoveredSlot);
  const pinnedSlot = useAppStore((state) => state.pinnedSlot);
  const boardWorldPos = useAppStore((state) => state.boardWorldPos);
  const setBoardWorldPos = useAppStore((state) => state.setBoardWorldPos);
  const setHoveredSlot = useAppStore((state) => state.setHoveredSlot);
  const setPinnedSlot = useAppStore((state) => state.setPinnedSlot);

  const [displayedDay, setDisplayedDay] = useState(activeDay);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const slotGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const slotMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const shadowMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const lanternLightRef = useRef<THREE.PointLight>(null!);
  const lanternGlassMatRef = useRef<THREE.MeshStandardMaterial>(null!);
  const boardFaceMatRef = useRef<THREE.MeshStandardMaterial>(null!);

  // Flip/slide animation refs
  const animPhaseRef = useRef<"idle" | "out" | "in">("idle");
  const animProgressRef = useRef(1);
  const pendingDayRef = useRef(activeDay);
  const slotHoverProgress = useRef<number[]>([0, 0, 0, 0, 0, 0]);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Compute exact hill surface Y via raycast when hillMesh loads
  useEffect(() => {
    if (!hillMesh) return;
    const tempMesh = new THREE.Mesh(hillMesh.geometry);
    tempMesh.position.copy(HILL_POSITION);
    tempMesh.scale.copy(HILL_SCALE);
    tempMesh.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster(
      new THREE.Vector3(BOARD_XZ[0], 60, BOARD_XZ[1]),
      new THREE.Vector3(0, -1, 0)
    );
    const hits = raycaster.intersectObject(tempMesh, false);
    if (hits.length > 0) {
      setBoardWorldPos([BOARD_XZ[0], hits[0].point.y, BOARD_XZ[1]]);
    }
  }, [hillMesh, setBoardWorldPos]);

  // Procedural wood + contact shadow + 4 day header textures (created once, disposed on unmount)
  const woodTexture = useMemo(() => createWoodTexture(), []);
  const shadowTexture = useMemo(() => createContactShadowTexture(), []);
  const dayHeaderTextures = useMemo(() => {
    const map: Record<number, THREE.CanvasTexture> = {};
    for (const d of TIMELINE_DAYS) {
      map[d.day] = createDayHeaderTexture(d.day);
    }
    return map;
  }, []);

  // 6 reusable slot canvas textures (redrawn only when displayedDay changes)
  const slotTextures = useMemo(() => {
    return Array.from({ length: 6 }, () => {
      const canvas = document.createElement("canvas");
      canvas.width = 360;
      canvas.height = 220;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return { canvas, tex };
    });
  }, []);

  // Dispose textures on unmount
  useEffect(() => {
    return () => {
      woodTexture.dispose();
      shadowTexture.dispose();
      Object.values(dayHeaderTextures).forEach((t) => t.dispose());
      slotTextures.forEach(({ tex }) => tex.dispose());
      document.body.style.cursor = "auto";
    };
  }, [woodTexture, shadowTexture, dayHeaderTextures, slotTextures]);

  // Trigger 0.6s card flip/slide when activeDay changes
  useEffect(() => {
    if (activeDay === pendingDayRef.current && displayedDay === activeDay) return;
    pendingDayRef.current = activeDay;
    if (reducedMotion) {
      setDisplayedDay(activeDay);
      animPhaseRef.current = "idle";
      animProgressRef.current = 1;
      return;
    }
    animPhaseRef.current = "out";
    animProgressRef.current = 0;
  }, [activeDay, displayedDay, reducedMotion]);

  const dayEvents = useMemo(
    () => TIMELINE_EVENTS.filter((e) => e.day === displayedDay).slice(0, 6),
    [displayedDay]
  );

  // Redraw slot textures when displayedDay changes
  useEffect(() => {
    dayEvents.forEach((ev, idx) => {
      if (slotTextures[idx]) {
        drawSlotTexture(slotTextures[idx].canvas, ev);
        slotTextures[idx].tex.needsUpdate = true;
      }
    });
  }, [dayEvents, slotTextures]);

  const projectSlotToScreen = (idx: number): { screenX: number; screenY: number } => {
    const grp = slotGroupRefs.current[idx];
    if (!grp) return { screenX: size.width / 2, screenY: size.height / 2 };
    grp.getWorldPosition(tempVec);
    tempVec.project(camera);
    return {
      screenX: (tempVec.x * 0.5 + 0.5) * size.width,
      screenY: (-tempVec.y * 0.5 + 0.5) * size.height,
    };
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // 1. Lantern & warm night parchment transition
    const isNight = mode === "night";
    if (lanternLightRef.current) {
      const targetIntensity = isNight ? 4.2 : 0;
      lanternLightRef.current.intensity = THREE.MathUtils.lerp(
        lanternLightRef.current.intensity,
        targetIntensity,
        dt * 3
      );
    }
    if (lanternGlassMatRef.current) {
      const targetEmissive = isNight ? 2.2 : 0.05;
      lanternGlassMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        lanternGlassMatRef.current.emissiveIntensity,
        targetEmissive,
        dt * 3
      );
    }
    if (boardFaceMatRef.current) {
      const targetColor = isNight ? new THREE.Color("#ecd6b3") : new THREE.Color("#ffffff");
      boardFaceMatRef.current.color.lerp(targetColor, dt * 3);
    }

    // 2. Day swap slide/flip animation (~0.6s total)
    let flipScaleX = 1;
    let slideOffsetY = 0;
    if (animPhaseRef.current === "out") {
      animProgressRef.current += dt / 0.28;
      if (animProgressRef.current >= 1) {
        setDisplayedDay(pendingDayRef.current);
        animPhaseRef.current = "in";
        animProgressRef.current = 0;
      } else {
        const t = animProgressRef.current;
        flipScaleX = Math.max(0.02, 1 - t);
        slideOffsetY = -0.06 * t;
      }
    } else if (animPhaseRef.current === "in") {
      animProgressRef.current += dt / 0.32;
      if (animProgressRef.current >= 1) {
        animPhaseRef.current = "idle";
        animProgressRef.current = 1;
      } else {
        const t = animProgressRef.current;
        const ease = 1 - Math.pow(1 - t, 3);
        flipScaleX = Math.max(0.02, ease);
        slideOffsetY = 0.06 * (1 - ease);
      }
    }

    // 3. Per-slot hover pop (+0.35 z, scale 1.12, soft shadow & brightening)
    const activePinnedIdx =
      pinnedSlot && pinnedSlot.day === displayedDay ? pinnedSlot.index : null;
    const activeTargetIdx = hoveredIdx ?? activePinnedIdx;

    for (let i = 0; i < 6; i++) {
      const grp = slotGroupRefs.current[i];
      if (!grp) continue;
      const target = activeTargetIdx === i ? 1 : 0;
      const step = reducedMotion ? 1 : Math.min(1, dt * 11);
      slotHoverProgress.current[i] = THREE.MathUtils.lerp(
        slotHoverProgress.current[i],
        target,
        step
      );
      const p = slotHoverProgress.current[i];
      const basePos = SLOT_POSITIONS[i];

      grp.position.set(basePos[0], basePos[1] + slideOffsetY, basePos[2] + p * 0.35);
      const s = 1 + p * 0.12;
      grp.scale.set(s * flipScaleX, s, s);
      grp.rotation.z = SLOT_TILTS[i] * (1 - p * 0.7);

      const mat = slotMatRefs.current[i];
      if (mat) {
        const tint = isNight ? 0.94 + p * 0.14 : 0.96 + p * 0.12;
        mat.color.setRGB(tint, tint * (isNight ? 0.94 : 0.99), tint * (isNight ? 0.86 : 0.98));
      }
      const shMat = shadowMatRefs.current[i];
      if (shMat) {
        shMat.opacity = 0.16 + p * 0.24;
      }
    }

    // Keep anchored popover screen coordinates updated smoothly during orbit/zoom
    if (hoveredIdx !== null && hoveredSlot && hoveredSlot.day === displayedDay) {
      const coords = projectSlotToScreen(hoveredIdx);
      if (
        Math.abs(coords.screenX - hoveredSlot.screenX) > 1.5 ||
        Math.abs(coords.screenY - hoveredSlot.screenY) > 1.5
      ) {
        setHoveredSlot({ ...hoveredSlot, ...coords });
      }
    } else if (activePinnedIdx !== null && pinnedSlot) {
      const coords = projectSlotToScreen(activePinnedIdx);
      if (
        Math.abs(coords.screenX - pinnedSlot.screenX) > 1.5 ||
        Math.abs(coords.screenY - pinnedSlot.screenY) > 1.5
      ) {
        setPinnedSlot({ ...pinnedSlot, ...coords });
      }
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, idx: number, ev: TimelineEvent) => {
    e.stopPropagation();
    setHoveredIdx(idx);
    document.body.style.cursor = "pointer";
    const coords = projectSlotToScreen(idx);
    setHoveredSlot({ day: displayedDay, index: idx, event: ev, ...coords });
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>, idx: number) => {
    e.stopPropagation();
    setHoveredIdx((prev) => (prev === idx ? null : prev));
    document.body.style.cursor = "auto";
    setHoveredSlot(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>, idx: number, ev: TimelineEvent) => {
    e.stopPropagation();
    const coords = projectSlotToScreen(idx);
    if (pinnedSlot && pinnedSlot.day === displayedDay && pinnedSlot.index === idx) {
      setPinnedSlot(null);
    } else {
      setPinnedSlot({ day: displayedDay, index: idx, event: ev, ...coords });
    }
  };

  return (
    <group
      position={boardWorldPos}
      rotation={[0, -Math.PI / 2, 0]}
      scale={BOARD_SCALE}
      name="timeline-notice-board"
    >
      {/* Dedicated warm local fill light */}
      <directionalLight position={[-3, 4, 4]} intensity={0.65} color="#fff1dc" />

      {/* Soft contact shadow on hill */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[3.4, 1.5]} />
        <meshBasicMaterial
          map={shadowTexture}
          transparent
          depthWrite={false}
          opacity={0.75}
        />
      </mesh>

      {/* Two thick wooden posts sunk into the ground */}
      <mesh position={[-1.32, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.15, 2.55, 0.15]} />
        <meshStandardMaterial map={woodTexture} roughness={0.88} color="#7d5c48" />
      </mesh>
      <mesh position={[1.32, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.15, 2.55, 0.15]} />
        <meshStandardMaterial map={woodTexture} roughness={0.88} color="#7d5c48" />
      </mesh>

      {/* Two rope ties wrapping each post */}
      {[-1.32, 1.32].map((px, i) => (
        <group key={`rope-${i}`} position={[px, 1.98, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.11, 0.025, 6, 12]} />
            <meshStandardMaterial color="#bfa482" roughness={0.95} />
          </mesh>
          <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.11, 0.024, 6, 12]} />
            <meshStandardMaterial color="#b39674" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Board assembly centered at local y = 1.35 */}
      <group position={[0, 1.35, 0]}>
        {/* Outer beveled wooden backing & frame */}
        <mesh position={[0, 0, -0.04]} castShadow receiveShadow>
          <boxGeometry args={[2.92, 1.88, 0.1]} />
          <meshStandardMaterial map={woodTexture} roughness={0.86} color="#6f503d" />
        </mesh>

        {/* Top, bottom, left, right beveled frame rails */}
        <mesh position={[0, 0.91, 0.02]}>
          <boxGeometry args={[2.96, 0.1, 0.09]} />
          <meshStandardMaterial map={woodTexture} roughness={0.84} color="#84604a" />
        </mesh>
        <mesh position={[0, -0.91, 0.02]}>
          <boxGeometry args={[2.96, 0.1, 0.09]} />
          <meshStandardMaterial map={woodTexture} roughness={0.84} color="#84604a" />
        </mesh>
        <mesh position={[-1.42, 0, 0.02]}>
          <boxGeometry args={[0.1, 1.9, 0.09]} />
          <meshStandardMaterial map={woodTexture} roughness={0.84} color="#84604a" />
        </mesh>
        <mesh position={[1.42, 0, 0.02]}>
          <boxGeometry args={[0.1, 1.9, 0.09]} />
          <meshStandardMaterial map={woodTexture} roughness={0.84} color="#84604a" />
        </mesh>

        {/* Small shingled pitched roof */}
        <group position={[0, 1.07, 0.02]}>
          <mesh position={[0, 0.06, 0.16]} rotation={[0.34, 0, 0]} castShadow>
            <boxGeometry args={[3.14, 0.07, 0.56]} />
            <meshStandardMaterial color="#876156" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, -0.16]} rotation={[-0.34, 0, 0]} castShadow>
            <boxGeometry args={[3.14, 0.07, 0.56]} />
            <meshStandardMaterial color="#7d584e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[3.18, 0.08, 0.12]} />
            <meshStandardMaterial color="#6a493c" roughness={0.88} />
          </mesh>
        </group>

        {/* Hanging lantern on top-right post */}
        <group position={[1.48, 0.88, 0.16]}>
          <mesh position={[-0.12, 0.08, -0.06]}>
            <boxGeometry args={[0.28, 0.04, 0.04]} />
            <meshStandardMaterial color="#593f33" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
            <meshStandardMaterial color="#4e3932" metalness={0.35} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <coneGeometry args={[0.11, 0.08, 6]} />
            <meshStandardMaterial color="#5c4239" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.07, 0.06, 0.14, 6]} />
            <meshStandardMaterial
              ref={lanternGlassMatRef}
              color="#ffe2b0"
              emissive="#ffae52"
              emissiveIntensity={0.05}
              roughness={0.3}
            />
          </mesh>
          <pointLight
            ref={lanternLightRef}
            position={[-0.2, -0.25, 0.35]}
            color="#ffba6b"
            intensity={0}
            distance={7}
            decay={2}
          />
        </group>

        {/* Cream parchment backing with Day Heading */}
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[2.7, 1.68]} />
          <meshStandardMaterial
            ref={boardFaceMatRef}
            map={dayHeaderTextures[displayedDay] ?? dayHeaderTextures[1]}
            roughness={0.92}
          />
        </mesh>

        {/* 6 Separate Event Slot Meshes */}
        {dayEvents.map((ev, idx) => (
          <group
            key={`slot-${idx}`}
            ref={(el) => {
              slotGroupRefs.current[idx] = el;
            }}
            position={SLOT_POSITIONS[idx]}
            rotation={[0, 0, SLOT_TILTS[idx]]}
          >
            {/* Soft drop shadow behind slot */}
            <mesh position={[0.015, -0.018, -0.008]}>
              <planeGeometry args={[0.7, 0.44]} />
              <meshBasicMaterial
                ref={(el) => {
                  shadowMatRefs.current[idx] = el;
                }}
                color="#2e1d16"
                transparent
                opacity={0.16}
                depthWrite={false}
              />
            </mesh>

            {/* Pinned Parchment Card */}
            <mesh
              onPointerOver={(e) => handlePointerOver(e, idx, ev)}
              onPointerOut={(e) => handlePointerOut(e, idx)}
              onClick={(e) => handleClick(e, idx, ev)}
            >
              <planeGeometry args={[0.68, 0.42]} />
              <meshStandardMaterial
                ref={(el) => {
                  slotMatRefs.current[idx] = el;
                }}
                map={slotTextures[idx]?.tex}
                roughness={0.9}
              />
            </mesh>

            {/* Four corner nails */}
            {[
              [-0.31, 0.18],
              [0.31, 0.18],
              [-0.31, -0.18],
              [0.31, -0.18],
            ].map(([nx, ny], nIdx) => (
              <mesh key={`nail-${nIdx}`} position={[nx, ny, 0.008]}>
                <sphereGeometry args={[0.012, 6, 6]} />
                <meshStandardMaterial color="#5c473f" metalness={0.5} roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Low-poly stone rose-brown rocks & grass tufts around the base */}
      {[
        [-1.38, 0.06, 0.18, 0.16],
        [1.34, 0.05, 0.22, 0.14],
        [-0.9, 0.04, 0.25, 0.1],
        [1.55, 0.07, -0.1, 0.17],
      ].map(([rx, ry, rz, rs], i) => (
        <mesh key={`rock-${i}`} position={[rx, ry, rz]} rotation={[i, i * 0.7, 0]}>
          <dodecahedronGeometry args={[rs, 0]} />
          <meshStandardMaterial color="#8f6e62" roughness={0.94} />
        </mesh>
      ))}

      {[
        [-1.18, 0.08, 0.2, 0.12],
        [-1.48, 0.09, 0.12, -0.2],
        [1.18, 0.08, 0.18, 0.18],
        [1.46, 0.09, 0.1, -0.15],
        [-0.25, 0.07, 0.2, 0.08],
        [0.45, 0.07, 0.22, -0.12],
      ].map(([gx, gy, gz, rot], i) => (
        <mesh key={`tuft-${i}`} position={[gx, gy, gz]} rotation={[0.15, rot, rot * 0.6]}>
          <coneGeometry args={[0.05, 0.22, 4]} />
          <meshStandardMaterial color="#3c6e26" roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}
