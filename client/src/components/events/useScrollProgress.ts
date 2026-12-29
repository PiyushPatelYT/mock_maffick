'use client';

import { useEffect, useRef } from 'react';

export interface ScrollState {
  progress: number;
  rawProgress: number;
  deltaY: number;
}

export function useScrollProgress(reducedMotion: boolean) {
  const stateRef = useRef<ScrollState>({
    progress: 0,
    rawProgress: 0,
    deltaY: 0,
  });
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;
  }, []);

  const step = (dt: number): ScrollState => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const raw = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    const factor = reducedMotion ? 1 : Math.min(1, dt * 4);
    stateRef.current.progress += (raw - stateRef.current.progress) * factor;
    stateRef.current.rawProgress = raw;
    stateRef.current.deltaY = window.scrollY - lastYRef.current;
    lastYRef.current = window.scrollY;
    return stateRef.current;
  };

  return { step };
}
