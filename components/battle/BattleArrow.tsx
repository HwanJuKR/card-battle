'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';

interface BattleArrowProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  isAOE?: boolean;
  onComplete: () => void;
}

export default function BattleArrow({
  fromX,
  fromY,
  toX,
  toY,
  isAOE = false,
  onComplete,
}: BattleArrowProps) {
  const id = useId();
  const dx = toX - fromX;
  const dy = toY - fromY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const gradId = `grad-${id.replace(/:/g, '')}`;

  return (
    <motion.div
      className="fixed pointer-events-none z-10"
      style={{
        left: fromX,
        top: fromY,
        transformOrigin: '0 0',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <svg
        width={distance}
        height="20"
        style={{
          transform: `rotate(${angle}deg) translateY(-10px)`,
          overflow: 'visible',
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: isAOE ? '#b91c1c' : '#0d9488', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: isAOE ? '#991b1b' : '#0f766e', stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        <motion.line
          x1="0"
          y1="10"
          x2={distance}
          y2="10"
          stroke={`url(#${gradId})`}
          strokeWidth={isAOE ? 3 : 2}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 3, ease: [0.25, 0.1, 0.25, 1] }}
          onAnimationComplete={onComplete}
        />

        <motion.polygon
          points={`${distance},10 ${distance - 15},3 ${distance - 15},17`}
          fill={isAOE ? '#b91c1c' : '#0d9488'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.6, duration: 0.4, ease: 'easeOut' }}
        />

        {isAOE && (
          <motion.circle
            cx={distance}
            cy="10"
            r="6"
            fill="none"
            stroke="#b91c1c"
            strokeWidth="1.5"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ delay: 2.8, duration: 0.4, ease: 'easeOut' }}
          />
        )}
      </svg>
    </motion.div>
  );
}
