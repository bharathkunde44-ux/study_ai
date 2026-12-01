import React from 'react';
import { VisorEyeLayer } from './VisorEyeLayer';
import type { RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';
import { ShieldCheck, Sparkles, Frown } from 'lucide-react';

interface Cinematic3DWorldProps {
  cursor: CursorPosition;
  robotState: RobotState;
}

export const Cinematic3DWorld: React.FC<Cinematic3DWorldProps> = ({ cursor, robotState }) => {
  const isPassword = robotState === 'PASSWORD_FOCUSED';
  const isError = robotState === 'AUTH_ERROR';
  const isSuccess = robotState === 'AUTH_SUCCESS';

  // 2.5D Cursor Parallax & Head/Body Tilt
  const parallaxX = cursor.x * 12;
  const parallaxY = cursor.y * 8;
  const rotateY = isPassword ? -8 : cursor.x * 3.5;
  const rotateX = cursor.y * -2.0;

  return (
    <div className="fixed inset-0 w-full h-full bg-[#060913] select-none pointer-events-none z-0 overflow-hidden">
      {/* 1. ATMOSPHERIC DEEP-SPACE / DIGITAL LIGHTING & PARTICLES */}
      <div className="absolute top-1/4 left-1/4 w-[650px] h-[650px] bg-purple-600/12 rounded-full filter blur-[160px]" />
      <div className="absolute bottom-1/4 left-1/3 w-[600px] h-[600px] bg-cyan-600/14 rounded-full filter blur-[160px]" />

      {/* Futuristic Floor Grid Accent */}
      <div className="absolute bottom-0 left-0 right-0 h-56 bg-gradient-to-t from-cyan-950/25 via-purple-950/10 to-transparent border-t border-cyan-500/15 opacity-70" />

      {/* 2. LIVING INTERACTIVE AI ROBOT COMPANION (Left/Center-Left ~55% width) */}
      <div className="w-full h-full max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 h-full flex items-center justify-center relative">
          {/* Ambient Glow Aura behind Robot */}
          <div
            className={`absolute w-[480px] h-[480px] rounded-full filter blur-[130px] transition-all duration-700 ${
              isPassword
                ? 'bg-amber-500/20 scale-95'
                : isError
                ? 'bg-rose-500/25 scale-105'
                : isSuccess
                ? 'bg-emerald-500/25 scale-110'
                : 'bg-cyan-500/15'
            }`}
          />

          {/* 2.5D Interactive Robot Mesh Container */}
          <div
            className="relative w-full max-w-xl aspect-square flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${parallaxX}px, ${
                isError ? parallaxY + 8 : isSuccess ? parallaxY - 14 : parallaxY
              }px, 0px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
              perspective: '1000px',
            }}
          >
            {/* BASE ROBOT IMAGE (EXACT MATCH TO REFERENCE ASSET) */}
            <img
              src="/robot_companion.png"
              alt="StudyAI Robot Companion"
              className={`w-full h-full object-contain transition-all duration-500 filter ${
                isPassword
                  ? 'brightness-90 contrast-105'
                  : isError
                  ? 'brightness-90 sepia-[0.15] hue-rotate-[320deg]'
                  : isSuccess
                  ? 'brightness-110 contrast-105'
                  : 'brightness-100'
              }`}
            />

            {/* VISOR EYE & PUPIL TRACKING OVERLAY LAYER */}
            <VisorEyeLayer cursor={cursor} robotState={robotState} />

            {/* STATUS BADGE OVERLAY */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
              {isPassword && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-amber-500/40 text-amber-300 text-xs font-medium backdrop-blur-xl shadow-2xl animate-fade-in">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Don't worry, I won't look at your password!</span>
                </div>
              )}

              {isError && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-rose-500/40 text-rose-300 text-xs font-medium backdrop-blur-xl shadow-2xl animate-bounce">
                  <Frown className="w-4 h-4 text-rose-400" />
                  <span>Authentication failed. Please check credentials.</span>
                </div>
              )}

              {isSuccess && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-medium backdrop-blur-xl shadow-2xl animate-pulse">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>YES! Welcome back to StudyAI!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
