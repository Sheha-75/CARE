import React from 'react';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import { useThemeMode, MONO } from '../theme';

/**
 * Clean, Professional Monochrome (Black & White) Background:
 * 1. Precision geometric dot grid pattern
 * 2. Subtle monochrome light diffusion
 * 3. Minimal silver sweeping telemetry scanline
 * 4. Micro floating data nodes
 */
export function CyberBackground() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        backgroundColor: isDark ? MONO.black : '#fafafa',
      }}
    >
      {/* 1. Precision Dot Grid Pattern (Subtle Monochrome) */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: isDark ? 0.045 : 0.035,
          backgroundImage: isDark
            ? `radial-gradient(circle at 50% 50%, #ffffff 1px, transparent 1px)`
            : `radial-gradient(circle at 50% 50%, #000000 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      />

      {/* 2. Top-Left Soft Ambient Diffused Light */}
      <motion.div
        animate={{
          opacity: isDark ? [0.06, 0.12, 0.06] : [0.03, 0.07, 0.03],
          scale: [1, 1.1, 1],
        }}
        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '-15%',
          left: '-10%',
          width: '50vw',
          height: '50vw',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 65%)'
            : 'radial-gradient(circle, rgba(0, 0, 0, 0.08) 0%, transparent 65%)',
        }}
      />

      {/* 3. Bottom-Right Soft Ambient Light */}
      <motion.div
        animate={{
          opacity: isDark ? [0.04, 0.09, 0.04] : [0.02, 0.05, 0.02],
          scale: [1, 1.15, 1],
        }}
        transition={{ repeat: Infinity, duration: 10, delay: 2, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '-10%',
          width: '55vw',
          height: '55vw',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(0, 0, 0, 0.06) 0%, transparent 70%)',
        }}
      />

      {/* 4. Elegant Minimal Silver Sweeping Line */}
      <motion.div
        animate={{ top: ['-5%', '105%'] }}
        transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: 1,
          background: isDark
            ? 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.25) 50%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.12) 50%, transparent 100%)',
          boxShadow: isDark
            ? '0 0 12px rgba(255, 255, 255, 0.2)'
            : '0 0 8px rgba(0, 0, 0, 0.06)',
        }}
      />

      {/* 5. Minimal Drifting Micro Data Points */}
      {[
        { x: '14%', y: '20%', d: 0, s: 3 },
        { x: '82%', y: '28%', d: 2, s: 3 },
        { x: '28%', y: '75%', d: 4, s: 3 },
        { x: '72%', y: '84%', d: 1, s: 3 },
      ].map((n, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -14, 0],
            opacity: isDark ? [0.2, 0.6, 0.2] : [0.1, 0.35, 0.1],
          }}
          transition={{
            repeat: Infinity,
            duration: 5 + i,
            delay: n.d,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: n.x,
            top: n.y,
            width: n.s,
            height: n.s,
            borderRadius: '50%',
            backgroundColor: isDark ? '#ffffff' : '#000000',
          }}
        />
      ))}
    </Box>
  );
}

