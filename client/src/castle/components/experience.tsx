"use client";

import Scene from "./scene";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  Bvh,
} from "@react-three/drei";
import TimelineCameraRig from "./TimelineCameraRig";
import "./grass-material";
import "./flag-material";
import "./smoke-material";
import "./day-night-material";
import SkySettings from "./sky-settings";
import CloudSettings from "./cloud-settings";
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { useAppStore } from "@/castle/store";

export default function Experience() {
  const { gl } = useThree();
  const init = useAppStore((state) => state.init);
  const loadingState = useAppStore((state) => state.loadingState);

  useEffect(() => {
    if (gl && loadingState === "idle") {
      void init(gl);
    }
  }, [gl]);

  return (
    <>
      <SkySettings />
      <CloudSettings />

      <Scene />
      <TimelineCameraRig />

      <Bvh firstHitOnly={true} />
      <AdaptiveDpr pixelated={true} />
      <AdaptiveEvents />
    </>
  );
}
