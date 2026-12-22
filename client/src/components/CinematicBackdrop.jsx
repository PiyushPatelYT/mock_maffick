'use client';

import { motion } from 'framer-motion';

/**
 * Animated Ken-Burns Game of Thrones background layer with Dark Blue / Red / Purple grading.
 */
export default function CinematicBackdrop({
  imageUrl,
  opacity = 0.42,
  duration = 22,
  overlay = 'linear-gradient(180deg, rgba(5,8,22,0.88) 0%, rgba(11,17,43,0.68) 48%, rgba(5,8,22,0.94) 100%)',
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
        animate={{ scale: 1.09, x: [-8, 8, -8], y: [-5, 5, -5] }}
        transition={{ duration, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          inset: '-4%',
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity,
          filter: 'contrast(1.1) saturate(0.95)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: overlay,
        }}
      />
      {/* Subtle Crimson & Royal Purple atmospheric edge glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 15% 20%, rgba(124, 58, 237, 0.22), transparent 50%), radial-gradient(circle at 85% 80%, rgba(220, 38, 38, 0.18), transparent 50%)',
        }}
      />
    </div>
  );
}
