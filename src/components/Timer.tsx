'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TimerProps {
  elapsedTime: number; // in seconds
  totalTime: number; // in minutes
}

export default function Timer({ elapsedTime, totalTime }: TimerProps) {
  const totalSeconds = totalTime * 60;
  const remainingTime = Math.max(0, totalSeconds - elapsedTime);
  const progress = (elapsedTime / totalSeconds) * 100;

  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  // Determine color based on remaining time
  const getColor = () => {
    const percentageRemaining = (remainingTime / totalSeconds) * 100;
    if (percentageRemaining > 20) return 'text-gray-900';
    if (percentageRemaining > 10) return 'text-orange-500';
    return 'text-red-500';
  };

  const getProgressColor = () => {
    const percentageRemaining = (remainingTime / totalSeconds) * 100;
    if (percentageRemaining > 20) return 'from-blue-400 to-blue-600';
    if (percentageRemaining > 10) return 'from-orange-400 to-orange-600';
    return 'from-red-400 to-red-600';
  };

  return (
    <div className="relative w-48 h-48">
      {/* Background circle */}
      <svg className="absolute inset-0 w-full h-full transform -rotate-90">
        <circle
          cx="96"
          cy="96"
          r="88"
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          className="text-gray-200"
        />
        {/* Progress circle */}
        <motion.circle
          cx="96"
          cy="96"
          r="88"
          stroke="url(#gradient)"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 88}`}
          strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress / 100)}`}
          initial={{ strokeDashoffset: `${2 * Math.PI * 88}` }}
          animate={{ strokeDashoffset: `${2 * Math.PI * 88 * (1 - progress / 100)}` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" className={`${getProgressColor().split(' ')[0].replace('from-', 'text-')}`} />
            <stop offset="100%" className={`${getProgressColor().split(' ')[1].replace('to-', 'text-')}`} />
          </linearGradient>
        </defs>
      </svg>

      {/* Timer display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          className={`text-4xl font-bold ${getColor()}`}
          animate={remainingTime <= 60 ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 1, repeat: remainingTime <= 60 ? Infinity : 0 }}
        >
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </motion.div>
        <div className="text-sm text-gray-500 mt-1">
          残り時間
        </div>
      </div>
    </div>
  );
}