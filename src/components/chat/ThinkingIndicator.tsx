import React, { useState, useEffect } from 'react';
import type { PersonalityMode } from '../../types';

interface ThinkingIndicatorProps {
  persona?: PersonalityMode;
}

const THINKING_PHASES = ['Analyzing', 'Synthesizing', 'Reasoning', 'Composing'];

export const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({ persona = 'Friendly' }) => {
  const isFriendly = persona === 'Friendly';
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % THINKING_PHASES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const accentColor = isFriendly ? 'rgba(56, 189, 248, 0.6)' : 'rgba(168, 85, 247, 0.6)';
  const accentColorFaint = isFriendly ? 'rgba(56, 189, 248, 0.15)' : 'rgba(168, 85, 247, 0.15)';

  return (
    <div className="flex items-center gap-3 py-2">
      {/* Neural pulse rings */}
      <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
        {/* Expanding rings */}
        <span
          className="absolute inset-0 rounded-full animate-neural-pulse"
          style={{ border: `1.5px solid ${accentColorFaint}` }}
        />
        <span
          className="absolute inset-0 rounded-full animate-neural-pulse"
          style={{
            border: `1.5px solid ${accentColorFaint}`,
            animationDelay: '0.5s',
          }}
        />
        <span
          className="absolute inset-0 rounded-full animate-neural-pulse"
          style={{
            border: `1.5px solid ${accentColorFaint}`,
            animationDelay: '1s',
          }}
        />
        {/* Center dot */}
        <span
          className="relative w-2.5 h-2.5 rounded-full animate-pulse z-10"
          style={{ backgroundColor: accentColor }}
        />
      </div>

      {/* Phase text */}
      <div className="flex items-center gap-1.5">
        <span
          className="text-sm font-medium transition-all duration-300"
          style={{ color: isFriendly ? '#94a3b8' : '#a3a3b8' }}
          key={phaseIndex}
        >
          {THINKING_PHASES[phaseIndex]}
        </span>
        <div className="flex gap-0.5 items-center ml-0.5">
          <span
            className="w-1 h-1 rounded-full animate-bounce"
            style={{ backgroundColor: accentColor, animationDelay: '0s' }}
          />
          <span
            className="w-1 h-1 rounded-full animate-bounce"
            style={{ backgroundColor: accentColor, animationDelay: '0.15s' }}
          />
          <span
            className="w-1 h-1 rounded-full animate-bounce"
            style={{ backgroundColor: accentColor, animationDelay: '0.3s' }}
          />
        </div>
      </div>
    </div>
  );
};
