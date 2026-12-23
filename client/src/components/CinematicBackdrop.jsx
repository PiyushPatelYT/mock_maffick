'use client';

import { motion } from 'framer-motion';

/**
 * Animated Ken-Burns Game of Thrones background layer.
 */
export default function CinematicBackdrop({
  imageUrl,
  opacity = 0.55,
  duration = 22,
  overlay = 'linear-gradient(180deg, rgba(5,8,22,0.72) 0%, rgba(11,17,43,0.48) 48%, rgba(5,8,22,0.88) 100%)',
  tint = false,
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
          filter: 'brightness(1.12) contrast(1.06)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: overlay,
        }}
      />
      {tint && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 15% 20%, rgba(124, 58, 237, 0.16), transparent 50%), radial-gradient(circle at 85% 80%, rgba(220, 38, 38, 0.14), transparent 50%)',
          }}
        />
      )}
    </div>
  );
}
