'use client';

import { motion } from 'framer-motion';

/**
 * Animated Ken-Burns Game of Thrones background layer with flat dark scrim & dark vignette.
 */
export default function CinematicBackdrop({
  imageUrl,
  opacity = 0.55,
  duration = 22,
  scrim = 'rgba(20, 17, 15, 0.55)',
  vignette = true,
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={{ scale: 1.0, x: 0, y: 0 }}
        animate={{ scale: 1.07, x: [-6, 6, -6], y: [-4, 4, -4] }}
        transition={{ duration, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          inset: '-3%',
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity,
          filter: 'brightness(1.06) contrast(1.06)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: scrim,
        }}
      />
      {vignette && <div className="hero-vignette" />}
    </div>
  );
}
