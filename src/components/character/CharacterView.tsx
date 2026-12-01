import React from 'react';
import { EyeTrackingLayer } from './EyeTrackingLayer';
import { FloatingParticles } from './FloatingParticles';
import type { CharacterState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';
import { ShieldCheck, Sparkles, Frown } from 'lucide-react';

interface CharacterViewProps {
  cursor: CursorPosition;
  characterState: CharacterState;
}

export const CharacterView: React.FC<CharacterViewProps> = ({ cursor, characterState }) => {
  const isPassword = characterState === 'PASSWORD_FOCUSED';
  const isError = characterState === 'AUTH_ERROR';
  const isSuccess = characterState === 'AUTH_SUCCESS';

  // Subtle 2.5D Parallax Calculation
  const parallaxX = cursor.x * 10;
  const parallaxY = cursor.y * 6;
  const rotateY = isPassword ? -5 : cursor.x * 2.2;
  const rotateX = cursor.y * -1.5;

  return (
    <div className="relative w-full h-full min-h-[500px] lg:min-h-[680px] flex items-center justify-center overflow-hidden select-none">
      {/* Background Particles & Atmosphere */}
      <FloatingParticles />

      {/* Atmospheric Glow Aura behind Character */}
      <div
        className={`absolute w-[450px] h-[450px] rounded-full filter blur-[120px] transition-all duration-700 pointer-events-none ${
          isPassword
            ? 'bg-amber-500/20 scale-95'
            : isError
            ? 'bg-rose-500/25 scale-105'
            : isSuccess
            ? 'bg-emerald-500/25 scale-110'
            : 'bg-cyan-500/15'
        }`}
      />

      {/* 2.5D Interactive Character Container */}
      <div
        className="relative w-full max-w-xl aspect-square flex items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallaxX}px, ${
            isError ? parallaxY + 8 : isSuccess ? parallaxY - 12 : parallaxY
          }px, 0px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
          perspective: '1000px',
        }}
      >
        {/* BASE CHARACTER IMAGE (EXACT MATCH TO REFERENCE ASSET) */}
        <img
          src="/student_character.png"
          alt="StudyAI Student Character"
          className={`w-full h-full object-contain rounded-3xl transition-all duration-500 filter ${
            isPassword
              ? 'brightness-90 contrast-105'
              : isError
              ? 'brightness-90 sepia-[0.15] hue-rotate-[320deg]'
              : isSuccess
              ? 'brightness-110 contrast-105'
              : 'brightness-100'
          }`}
        />

        {/* EYE PUPIL & EYELID TRACKING OVERLAY LAYER (Behind Glasses) */}
        <EyeTrackingLayer cursor={cursor} characterState={characterState} />

        {/* STATUS BADGE OVERLAY */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          {isPassword && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-amber-500/40 text-amber-300 text-xs font-medium backdrop-blur-xl shadow-2xl animate-fade-in">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Privacy Active — Eyes closed for password entry</span>
            </div>
          )}

          {isError && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-rose-500/40 text-rose-300 text-xs font-medium backdrop-blur-xl shadow-2xl animate-bounce">
              <Frown className="w-4 h-4 text-rose-400" />
              <span>Incorrect credentials. Please try again.</span>
            </div>
          )}

          {isSuccess && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-medium backdrop-blur-xl shadow-2xl animate-pulse">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Authentication Successful! Welcome back.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
