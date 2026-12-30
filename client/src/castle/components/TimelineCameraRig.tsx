"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAppStore } from "@/castle/store";

type SeqPhase = "idle" | "zoom-in" | "hold" | "zoom-out";

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function TimelineCameraRig() {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const started = useAppStore((state) => state.started);
  const focusSequenceId = useAppStore((state) => state.focusSequenceId);
  const boardWorldPos = useAppStore((state) => state.boardWorldPos);
  const hoveredSlot = useAppStore((state) => state.hoveredSlot);
  const pinnedSlot = useAppStore((state) => state.pinnedSlot);

  const phaseRef = useRef<SeqPhase>("idle");
  const elapsedRef = useRef(0);
  const savedCamRef = useRef(new THREE.Vector3());
  const savedTargetRef = useRef(new THREE.Vector3());
  const startCamRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const frontCamRef = useRef(new THREE.Vector3());
  const boardCenterRef = useRef(new THREE.Vector3());
  const lastSeqIdRef = useRef(0);

  const hoveredRef = useRef(hoveredSlot);
  const pinnedRef = useRef(pinnedSlot);
  hoveredRef.current = hoveredSlot;
  pinnedRef.current = pinnedSlot;

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cancel sequence immediately on user drag or scroll
  useEffect(() => {
    const dom = gl.domElement;
    const cancelSequence = () => {
      if (phaseRef.current !== "idle") {
        phaseRef.current = "idle";
        elapsedRef.current = 0;
        if (controlsRef.current) {
          controlsRef.current.enabled = started;
        }
      }
    };

    dom.addEventListener("pointerdown", cancelSequence, { passive: true });
    dom.addEventListener("wheel", cancelSequence, { passive: true });
    dom.addEventListener("touchstart", cancelSequence, { passive: true });
    return () => {
      dom.removeEventListener("pointerdown", cancelSequence);
      dom.removeEventListener("wheel", cancelSequence);
      dom.removeEventListener("touchstart", cancelSequence);
    };
  }, [gl.domElement, started]);

  // Trigger or reset hold when Day Block is clicked
  useEffect(() => {
    if (focusSequenceId === 0 || focusSequenceId === lastSeqIdRef.current) return;
    lastSeqIdRef.current = focusSequenceId;

    const controls = controlsRef.current;
    if (!controls) return;

    const boardCenter = new THREE.Vector3(
      boardWorldPos[0],
      boardWorldPos[1] + 1.35 * 5.0,
      boardWorldPos[2]
    );
    const frontCam = new THREE.Vector3(
      boardCenter.x - 15.5,
      boardCenter.y,
      boardCenter.z
    );
    boardCenterRef.current.copy(boardCenter);
    frontCamRef.current.copy(frontCam);

    // If already holding, just reset the hold timer
    if (phaseRef.current === "hold") {
      elapsedRef.current = 0;
      return;
    }

    // Save current camera & target if starting fresh from idle
    if (phaseRef.current === "idle") {
      savedCamRef.current.copy(camera.position);
      savedTargetRef.current.copy(controls.target);
    }

    startCamRef.current.copy(camera.position);
    startTargetRef.current.copy(controls.target);
    controls.enabled = false;

    if (reducedMotion) {
      camera.position.copy(frontCam);
      controls.target.copy(boardCenter);
      camera.lookAt(boardCenter);
      phaseRef.current = "hold";
      elapsedRef.current = 0;
      return;
    }

    phaseRef.current = "zoom-in";
    elapsedRef.current = 0;
  }, [focusSequenceId, boardWorldPos, camera, reducedMotion]);

  useFrame((_, delta) => {
    const phase = phaseRef.current;
    const controls = controlsRef.current;
    if (phase === "idle" || !controls) return;

    const dt = Math.min(delta, 0.05);

    if (phase === "zoom-in") {
      elapsedRef.current += dt;
      const t = Math.min(1, elapsedRef.current / 1.4);
      const e = easeInOutCubic(t);

      camera.position.lerpVectors(startCamRef.current, frontCamRef.current, e);
      controls.target.lerpVectors(startTargetRef.current, boardCenterRef.current, e);
      camera.lookAt(controls.target);

      if (t >= 1) {
        phaseRef.current = "hold";
        elapsedRef.current = 0;
      }
    } else if (phase === "hold") {
      // Keep holding while user hovers a slot or has a card popover open
      if (hoveredRef.current || pinnedRef.current) {
        elapsedRef.current = 0;
        return;
      }
      elapsedRef.current += dt;
      if (elapsedRef.current >= 6.0) {
        if (reducedMotion) {
          camera.position.copy(savedCamRef.current);
          controls.target.copy(savedTargetRef.current);
          camera.lookAt(controls.target);
          controls.enabled = started;
          controls.update();
          phaseRef.current = "idle";
          return;
        }
        startCamRef.current.copy(camera.position);
        startTargetRef.current.copy(controls.target);
        phaseRef.current = "zoom-out";
        elapsedRef.current = 0;
      }
    } else if (phase === "zoom-out") {
      elapsedRef.current += dt;
      const t = Math.min(1, elapsedRef.current / 4.0);
      const e = easeInOutCubic(t);

      camera.position.lerpVectors(startCamRef.current, savedCamRef.current, e);
      controls.target.lerpVectors(startTargetRef.current, savedTargetRef.current, e);
      camera.lookAt(controls.target);

      if (t >= 1) {
        camera.position.copy(savedCamRef.current);
        controls.target.copy(savedTargetRef.current);
        controls.enabled = started;
        controls.update();
        phaseRef.current = "idle";
        elapsedRef.current = 0;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      minPolarAngle={Math.PI * 0.4}
      maxPolarAngle={Math.PI * 0.52}
      enableZoom={true}
      minDistance={110}
      maxDistance={180}
      makeDefault={true}
      enablePan={false}
      enableDamping={true}
      dampingFactor={0.02}
      enabled={started && phaseRef.current === "idle"}
      panSpeed={0.05}
      zoomSpeed={0.06}
    />
  );
}
