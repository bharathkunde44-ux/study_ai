import React, { useEffect, useRef, useState } from 'react';
import type { RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';
import { ShieldCheck, Sparkles, Frown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StudyAIRobotProps {
  cursor: CursorPosition;
  robotState: RobotState;
}

export const StudyAIRobot: React.FC<StudyAIRobotProps> = ({ cursor, robotState }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Smooth lerped tracking values (Refs for 60fps performance without React re-renders)
  const pupilX = useRef(0);
  const pupilY = useRef(0);
  const headRotX = useRef(0);
  const headRotY = useRef(0);
  const headRotZ = useRef(0);
  const bodyRotY = useRef(0);
  const bodyTranslateY = useRef(0);
  const eyelidHeight = useRef(0); // 0 (open) to 100 (fully closed)
  const handLeftX = useRef(-110);
  const handLeftY = useRef(40);
  const handRightX = useRef(110);
  const handRightY = useRef(40);

  // Animated DOM refs
  const headGroupRef = useRef<HTMLDivElement>(null);
  const bodyGroupRef = useRef<HTMLDivElement>(null);
  const pupilsGroupRef = useRef<HTMLDivElement>(null);
  const leftEyelidRef = useRef<HTMLDivElement>(null);
  const rightEyelidRef = useRef<HTMLDivElement>(null);
  const mouthPathRef = useRef<SVGPathElement>(null);
  const leftHandRef = useRef<HTMLDivElement>(null);
  const rightHandRef = useRef<HTMLDivElement>(null);
  const chestGlowRef = useRef<HTMLDivElement>(null);

  // Natural Blinking State
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const randomDelay = 2200 + Math.random() * 3800;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 160);
      }, randomDelay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // 60FPS RequestAnimationFrame Physics & Interpolation Loop
  useEffect(() => {
    let animFrameId: number;
    let startTime = performance.now();

    const animate = () => {
      const now = performance.now();
      const elapsed = (now - startTime) / 1000;

      const isPassword = robotState === 'PASSWORD_FOCUSED';
      const isEmail = robotState === 'EMAIL_FOCUSED';
      const isError = robotState === 'AUTH_ERROR';
      const isSuccess = robotState === 'AUTH_SUCCESS';
      const isAuth = robotState === 'AUTHENTICATING';

      // 1. Idle Natural Breathing & Floating Movement
      const floatY = Math.sin(elapsed * 2.2) * 7;

      // 2. Calculate Target Values based on Cursor & State
      let targetPupilX = cursor.x * 24; // max 24px tracking
      let targetPupilY = cursor.y * 16; // max 16px tracking
      let targetHeadY = cursor.x * 14;  // max 14deg head turn
      let targetHeadX = cursor.y * 10;  // max 10deg head tilt
      let targetHeadZ = 0;
      let targetBodyY = cursor.x * 5;
      let targetBodyYOffset = floatY;
      let targetEyelid = 0; // 0% closed

      let targetLeftHand: [number, number] = [-110, 40 + Math.cos(elapsed * 2) * 5];
      let targetRightHand: [number, number] = [110, 40 - Math.cos(elapsed * 2) * 5];

      if (isPassword) {
        // --- PASSWORD PRIVACY MODE ---
        // Robot turns face and body away, closes eyes 100%, raises hands in front of face
        targetPupilX = -15;
        targetPupilY = 8;
        targetHeadY = -28;
        targetHeadX = 12;
        targetHeadZ = -5;
        targetBodyY = -15;
        targetEyelid = 100; // Eyelids fully closed!
        targetLeftHand = [-45, -25]; // Hands up covering eyes
        targetRightHand = [45, -25];
      } else if (isError) {
        // --- DISAPPOINTED ERROR MODE ---
        targetPupilX = 0;
        targetPupilY = 12;
        targetHeadY = 0;
        targetHeadX = 18; // Head lowers down
        targetHeadZ = Math.sin(elapsed * 12) * 3; // Shakes head slightly
        targetBodyYOffset = floatY + 14; // Shoulders drop down
        targetEyelid = 65; // Sad drooping eyelids
        targetLeftHand = [-105, 65];
        targetRightHand = [105, 65];
      } else if (isSuccess) {
        // --- HAPPY SUCCESS MODE ---
        targetPupilX = 0;
        targetPupilY = -6;
        targetHeadY = 0;
        targetHeadX = -12; // Head lifts high
        targetHeadZ = Math.sin(elapsed * 8) * 6; // Joyful tilt
        targetBodyYOffset = floatY - 14 + Math.abs(Math.sin(elapsed * 8)) * -10; // Energetic bounce
        targetEyelid = 0;
        targetLeftHand = [-125, -45 + Math.sin(elapsed * 10) * 15]; // Waving hands high!
        targetRightHand = [125, -45 - Math.sin(elapsed * 10) * 15];
      } else if (isEmail) {
        // --- EMAIL ATTENTIVE MODE ---
        targetPupilX = 16;
        targetPupilY = 2;
        targetHeadY = 12;
        targetHeadX = -2;
      } else if (isAuth) {
        // --- AUTHENTICATING SCAN MODE ---
        targetPupilX = Math.sin(elapsed * 12) * 15;
        targetPupilY = 0;
        targetHeadZ = Math.sin(elapsed * 10) * 2;
      }

      if (isBlinking && !isPassword) {
        targetEyelid = 100;
      }

      // 3. Smooth Lerp Interpolation (Factor ~ 0.12 - 0.15 for organic delay)
      pupilX.current += (targetPupilX - pupilX.current) * 0.14;
      pupilY.current += (targetPupilY - pupilY.current) * 0.14;
      headRotX.current += (targetHeadX - headRotX.current) * 0.12;
      headRotY.current += (targetHeadY - headRotY.current) * 0.12;
      headRotZ.current += (targetHeadZ - headRotZ.current) * 0.12;
      bodyRotY.current += (targetBodyY - bodyRotY.current) * 0.1;
      bodyTranslateY.current += (targetBodyYOffset - bodyTranslateY.current) * 0.12;
      eyelidHeight.current += (targetEyelid - eyelidHeight.current) * 0.22;

      handLeftX.current += (targetLeftHand[0] - handLeftX.current) * 0.12;
      handLeftY.current += (targetLeftHand[1] - handLeftY.current) * 0.12;
      handRightX.current += (targetRightHand[0] - handRightX.current) * 0.12;
      handRightY.current += (targetRightHand[1] - handRightY.current) * 0.12;

      // 4. Update DOM Elements Directly for maximum 60fps performance
      if (headGroupRef.current) {
        headGroupRef.current.style.transform = `rotateY(${headRotY.current}deg) rotateX(${headRotX.current}deg) rotateZ(${headRotZ.current}deg)`;
      }

      if (bodyGroupRef.current) {
        bodyGroupRef.current.style.transform = `translateY(${bodyTranslateY.current}px) rotateY(${bodyRotY.current}deg)`;
      }

      if (pupilsGroupRef.current) {
        pupilsGroupRef.current.style.transform = `translate(${pupilX.current}px, ${pupilY.current}px)`;
      }

      if (leftEyelidRef.current && rightEyelidRef.current) {
        leftEyelidRef.current.style.height = `${eyelidHeight.current}%`;
        rightEyelidRef.current.style.height = `${eyelidHeight.current}%`;
      }

      if (mouthPathRef.current) {
        if (isError) {
          // Frown path
          mouthPathRef.current.setAttribute('d', 'M 10 14 Q 24 4 38 14');
        } else if (isSuccess) {
          // Wide Happy Smile path
          mouthPathRef.current.setAttribute('d', 'M 6 4 Q 24 20 42 4');
        } else {
          // Normal Smile path
          mouthPathRef.current.setAttribute('d', 'M 10 6 Q 24 16 38 6');
        }
      }

      if (leftHandRef.current && rightHandRef.current) {
        leftHandRef.current.style.transform = `translate(${handLeftX.current}px, ${handLeftY.current}px)`;
        rightHandRef.current.style.transform = `translate(${handRightX.current}px, ${handRightY.current}px)`;
      }

      if (chestGlowRef.current) {
        if (isSuccess) {
          chestGlowRef.current.style.boxShadow = '0 0 30px #10b981, 0 0 60px #10b981';
          chestGlowRef.current.style.backgroundColor = '#10b981';
        } else if (isError) {
          chestGlowRef.current.style.boxShadow = '0 0 25px #f43f5e';
          chestGlowRef.current.style.backgroundColor = '#f43f5e';
        } else if (isPassword) {
          chestGlowRef.current.style.boxShadow = '0 0 25px #f59e0b';
          chestGlowRef.current.style.backgroundColor = '#f59e0b';
        } else {
          chestGlowRef.current.style.boxShadow = '0 0 20px #8b5cf6, 0 0 40px #06b6d4';
          chestGlowRef.current.style.backgroundColor = '#8b5cf6';
        }
      }

      animFrameId = requestAnimationFrame(animate);
    };

    animFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameId);
  }, [cursor, robotState, isBlinking]);

  const isPassword = robotState === 'PASSWORD_FOCUSED';
  const isError = robotState === 'AUTH_ERROR';
  const isSuccess = robotState === 'AUTH_SUCCESS';

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[420px] lg:min-h-[540px] flex items-center justify-center select-none overflow-hidden"
    >
      {/* Soft Ambient Radial Lighting behind Robot */}
      <div
        className={`absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full filter blur-[90px] transition-all duration-700 pointer-events-none ${
          isPassword
            ? 'bg-amber-400/15 scale-95'
            : isError
            ? 'bg-rose-400/15 scale-100'
            : isSuccess
            ? 'bg-emerald-400/20 scale-110'
            : 'bg-purple-500/10'
        }`}
      />

      {/* Main Unified Animated Robot Structure */}
      <div
        ref={bodyGroupRef}
        className="relative w-[300px] sm:w-[360px] h-[380px] sm:h-[440px] flex flex-col items-center justify-center transition-transform duration-75 ease-out"
        style={{ perspective: '1000px' }}
      >
        {/* --- ROBOT HEAD --- */}
        <div
          ref={headGroupRef}
          className="relative w-[190px] sm:w-[220px] h-[160px] sm:h-[180px] z-20 transition-transform duration-75 ease-out"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Glossy White Helmet Shell */}
          <div className="absolute inset-0 rounded-[46px] bg-gradient-to-b from-white via-slate-50 to-slate-200 border-2 border-white shadow-[0_15px_35px_rgba(0,0,0,0.08)] flex items-center justify-center overflow-hidden">
            {/* Top Gloss Highlight */}
            <div className="absolute top-0 left-6 right-6 h-6 bg-white/80 rounded-b-2xl blur-[1px]" />
          </div>

          {/* Side Purple Ear Pods / Antennae */}
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-4 h-12 rounded-l-xl bg-purple-600 shadow-[0_0_12px_rgba(147,51,234,0.4)]" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-4 h-12 rounded-r-xl bg-purple-600 shadow-[0_0_12px_rgba(147,51,234,0.4)]" />

          {/* CURVED DARK HELMET VISOR SCREEN */}
          <div className="absolute top-[22px] left-[18px] right-[18px] bottom-[18px] rounded-[36px] bg-[#0c0d19] border border-slate-800 shadow-inner flex flex-col items-center justify-center overflow-hidden">
            {/* Visor Glare Effect */}
            <div className="absolute -top-12 -left-10 w-36 h-36 bg-gradient-to-br from-white/15 to-transparent rounded-full pointer-events-none transform -rotate-45" />

            {/* --- VISOR EYES & PUPILS CONTAINER --- */}
            <div ref={pupilsGroupRef} className="relative flex items-center justify-between w-[124px] sm:w-[140px] px-2 mb-2 transition-transform duration-75">
              {/* LEFT EYE */}
              <div className="relative w-11 sm:w-12 h-12 sm:h-14 rounded-2xl bg-gradient-to-b from-cyan-400 to-purple-500 shadow-[0_0_18px_rgba(6,182,212,0.6)] flex items-center justify-center overflow-hidden">
                {/* Pupil Core */}
                <div className="w-5 sm:w-6 h-6 sm:h-7 rounded-xl bg-[#090d16] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white absolute top-2 right-2 opacity-90" />
                </div>
                {/* Dynamic Eyelid Mask */}
                <div
                  ref={leftEyelidRef}
                  className="absolute top-0 left-0 right-0 bg-[#0c0d19] transition-all duration-75"
                  style={{ height: '0%' }}
                />
              </div>

              {/* RIGHT EYE */}
              <div className="relative w-11 sm:w-12 h-12 sm:h-14 rounded-2xl bg-gradient-to-b from-cyan-400 to-purple-500 shadow-[0_0_18px_rgba(6,182,212,0.6)] flex items-center justify-center overflow-hidden">
                {/* Pupil Core */}
                <div className="w-5 sm:w-6 h-6 sm:h-7 rounded-xl bg-[#090d16] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white absolute top-2 right-2 opacity-90" />
                </div>
                {/* Dynamic Eyelid Mask */}
                <div
                  ref={rightEyelidRef}
                  className="absolute top-0 left-0 right-0 bg-[#0c0d19] transition-all duration-75"
                  style={{ height: '0%' }}
                />
              </div>
            </div>

            {/* MOUTH ARC SVG */}
            <svg className="w-12 h-4 text-cyan-300 drop-shadow-[0_0_6px_rgba(6,182,212,0.8)]" viewBox="0 0 48 20">
              <path
                ref={mouthPathRef}
                d="M 10 6 Q 24 16 38 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* --- ROBOT NECK JOINT --- */}
        <div className="w-12 h-4 bg-slate-300 rounded-md border border-slate-400 shadow-inner -my-1 z-10" />

        {/* --- ROBOT TORSO & BODY --- */}
        <div className="relative w-[170px] sm:w-[190px] h-[180px] sm:h-[200px] z-10 flex flex-col items-center">
          {/* Glossy White Body Shell */}
          <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-white via-slate-100 to-slate-200 border-2 border-white shadow-[0_15px_30px_rgba(0,0,0,0.06)] overflow-hidden">
            {/* Metallic Dark Purple Chest Inset */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 sm:w-32 h-24 rounded-2xl bg-gradient-to-b from-[#1e1b4b] to-[#0f172a] border border-purple-900/50 flex flex-col items-center justify-center shadow-inner">
              {/* Glowing AI Core Emblem */}
              <div
                ref={chestGlowRef}
                className="w-10 h-10 rounded-full bg-purple-500 border-2 border-white/60 transition-all duration-300 flex items-center justify-center"
              >
                <div className="w-4 h-4 rounded-full bg-white animate-pulse" />
              </div>
              <span className="text-[9px] font-mono tracking-widest text-purple-300 mt-2">STUDY AI</span>
            </div>
          </div>
        </div>

        {/* --- FLOATING HANDS --- */}
        <div
          ref={leftHandRef}
          className="absolute z-30 w-11 h-11 rounded-full bg-gradient-to-b from-white to-slate-200 border-2 border-white shadow-[0_8px_20px_rgba(0,0,0,0.1)] flex items-center justify-center transition-transform duration-75"
        >
          <div className="w-4 h-4 rounded-full bg-purple-500/80 shadow-[0_0_8px_rgba(147,51,234,0.5)]" />
        </div>

        <div
          ref={rightHandRef}
          className="absolute z-30 w-11 h-11 rounded-full bg-gradient-to-b from-white to-slate-200 border-2 border-white shadow-[0_8px_20px_rgba(0,0,0,0.1)] flex items-center justify-center transition-transform duration-75"
        >
          <div className="w-4 h-4 rounded-full bg-purple-500/80 shadow-[0_0_8px_rgba(147,51,234,0.5)]" />
        </div>
      </div>

      {/* --- REACTION SPEECH BADGE OVERLAY --- */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none w-full max-w-xs text-center px-4">
        <AnimatePresence mode="wait">
          {isPassword && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/90 text-white text-xs font-semibold shadow-lg shadow-amber-500/30 backdrop-blur-md"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>🙈 I turned away & closed my eyes!</span>
            </motion.div>
          )}

          {isError && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/90 text-white text-xs font-semibold shadow-lg shadow-rose-500/30 backdrop-blur-md"
            >
              <Frown className="w-4 h-4 shrink-0" />
              <span>😔 Incorrect credentials! Try again.</span>
            </motion.div>
          )}

          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/90 text-white text-xs font-semibold shadow-lg shadow-emerald-500/30 backdrop-blur-md"
            >
              <Sparkles className="w-4 h-4 shrink-0 animate-spin-slow" />
              <span>✨ YES! Welcome to StudyAI!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
