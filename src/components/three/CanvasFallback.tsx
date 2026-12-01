import React from 'react';
import type { PersonalityMode } from '../../types';

interface CanvasFallbackProps {
  persona: PersonalityMode;
}

export const CanvasFallback: React.FC<CanvasFallbackProps> = ({ persona }) => {
  const isFriendly = persona === 'Friendly';

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-[220px]">
      {/* Outer ambient glow ring */}
      <div
        className={`absolute w-44 h-44 rounded-full filter blur-2xl opacity-60 animate-pulse-glow transition-all duration-700 ${
          isFriendly
            ? 'bg-gradient-to-tr from-cyan-500 via-sky-400 to-indigo-500'
            : 'bg-gradient-to-tr from-purple-600 via-violet-500 to-blue-600'
        }`}
      />

      {/* Inner glass orb sphere */}
      <div
        className={`relative w-28 h-28 rounded-full border border-white/20 backdrop-blur-md shadow-2xl flex items-center justify-center animate-float-slow transition-all duration-700 ${
          isFriendly
            ? 'bg-gradient-to-br from-cyan-400/30 via-indigo-500/20 to-purple-600/40 shadow-cyan-500/20'
            : 'bg-gradient-to-br from-purple-500/30 via-violet-600/20 to-blue-600/40 shadow-purple-500/20'
        }`}
      >
        {/* Core sphere glow */}
        <div
          className={`w-14 h-14 rounded-full filter blur-sm transition-all duration-700 ${
            isFriendly ? 'bg-cyan-300/80 shadow-lg shadow-cyan-400' : 'bg-purple-300/80 shadow-lg shadow-purple-400'
          }`}
        />
      </div>
    </div>
  );
};
