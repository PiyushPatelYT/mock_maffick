'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Preloads and manages sword drawing & sheathing HTML5 Audio
 * with browser autoplay-policy handling, overlap prevention, and mute/volume state.
 */
export function useSwordAudio(initialVolume = 0.28) {
  const drawAudioRef = useRef(null);
  const sheathAudioRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(initialVolume);
  const [audioBlocked, setAudioBlocked] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const draw = new Audio('/audio/sword-draw.wav');
      const sheath = new Audio('/audio/sword-sheath.wav');
      draw.preload = 'auto';
      sheath.preload = 'auto';
      draw.volume = initialVolume;
      sheath.volume = initialVolume;
      drawAudioRef.current = draw;
      sheathAudioRef.current = sheath;
    } catch {
      // Fallback gracefully if Audio constructor fails
    }

    return () => {
      drawAudioRef.current?.pause();
      sheathAudioRef.current?.pause();
    };
  }, [initialVolume]);

  useEffect(() => {
    const effective = isMuted ? 0 : volume;
    if (drawAudioRef.current) drawAudioRef.current.volume = effective;
    if (sheathAudioRef.current) sheathAudioRef.current.volume = effective;
  }, [isMuted, volume]);

  // Unlock audio after first user interaction if initial autoplay was blocked
  useEffect(() => {
    if (!audioBlocked) return;
    const unlock = () => {
      setAudioBlocked(false);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [audioBlocked]);

  const stopAll = useCallback(() => {
    [drawAudioRef.current, sheathAudioRef.current].forEach((a) => {
      if (a) {
        a.pause();
        a.currentTime = 0;
      }
    });
  }, []);

  const playSound = useCallback(
    async (type) => {
      if (isMuted) return;
      const target = type === 'draw' ? drawAudioRef.current : sheathAudioRef.current;
      if (!target) return;
      stopAll();
      try {
        target.currentTime = 0;
        target.volume = volume;
        await target.play();
        setAudioBlocked(false);
      } catch {
        // Autoplay restricted before user gesture — continue animation silently
        setAudioBlocked(true);
      }
    },
    [isMuted, stopAll, volume]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) stopAll();
      return next;
    });
  }, [stopAll]);

  return {
    isMuted,
    volume,
    audioBlocked,
    setVolume,
    toggleMute,
    playDraw: () => playSound('draw'),
    playSheath: () => playSound('sheath'),
  };
}
