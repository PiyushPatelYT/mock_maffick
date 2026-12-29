"use client";

import { extend, type ThreeElement } from "@react-three/fiber";
import fragment from "./fragmentFrag";
import vertex from "./vertexVert";
import * as THREE from "three";
import { shaderMaterial } from "@react-three/drei";

type DayNightMaterialProps = {
  uDayDiffuse: THREE.Texture | null;
  uNightDiffuse: THREE.Texture | null;
  uNightDiffuseDim: THREE.Texture | null;
  uShadowMap?: THREE.Texture | null;
  uHasShadowMap?: boolean;
  uTransitionFactor: number;
  uTime: number;
  color: THREE.Color;
};

const defaultDayNightUniforms: DayNightMaterialProps = {
  uDayDiffuse: null,
  uNightDiffuse: null,
  uNightDiffuseDim: null,
  uShadowMap: null,
  uHasShadowMap: false,
  uTransitionFactor: 0,
  uTime: 0,
  color: new THREE.Color(1, 1, 1),
};

export const DayNightMaterial = shaderMaterial(
  defaultDayNightUniforms,
  vertex,
  fragment
);

extend({ DayNightMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    dayNightMaterial: ThreeElement<typeof DayNightMaterial>;
  }
}
