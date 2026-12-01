import React, { useEffect, useRef, useState } from 'react';
import type { CharacterState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface EyeTrackingLayerProps {
  cursor: CursorPosition;
  characterState: CharacterState;
}

export const EyeTrackingLayer: React.FC<EyeTrackingLayerProps> = ({ cursor, characterState }) => {
  const [isBlinking, setIsBlinking] = useState(false);

  // Smooth lerped pupil positions
  const currentPupilX = useRef(0);
  const currentPupilY = useRef(0);
  const leftPupilRef = useRef<HTMLDivElement>(null);
  const rightPupilRef = useRef<HTMLDivElement>(null);
  const leftEyelidRef = useRef<HTMLDivElement>(null);
  const rightEyelidRef = useRef<HTMLDivElement>(null);

  // Randomized natural blinking loop
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const randomInterval = 2500 + Math.random() * 4500;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, randomInterval);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // RequestAnimationFrame lerp loop for smooth 60fps pupil cursor tracking
  useEffect(() => {
    let animFrameId: number;

    const animate = () => {
      const isPassword = characterState === 'PASSWORD_FOCUSED';
      const isEmail = characterState === 'EMAIL_FOCUSED';
      const isError = characterState === 'AUTH_ERROR';

      // 1. Calculate Target Pupil Offset
      let targetX = cursor.x * 12; // max 12px horizontal
      let targetY = cursor.y * 8;  // max 8px vertical

      if (isPassword) {
        targetX = -10;
        targetY = 4;
      } else if (isEmail) {
        // Look attentively right toward email field
        targetX = 9;
        targetY = 2;
      } else if (isError) {
        targetX = 0;
        targetY = 6;
      }

      // Smooth lerp (0.12 factor)
      currentPupilX.current += (targetX - currentPupilX.current) * 0.14;
      currentPupilY.current += (targetY - currentPupilY.current) * 0.14;

      if (leftPupilRef.current && rightPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${currentPupilX.current}px, ${currentPupilY.current}px)`;
        rightPupilRef.current.style.transform = `translate(${currentPupilX.current}px, ${currentPupilY.current}px)`;
      }

      // 2. Eyelid Height Adjustments (Blinking, Password Privacy, Error Droop)
      let eyelidHeight = '0%';
      if (isBlinking || isPassword) {
        eyelidHeight = '100%';
      } else if (isError) {
        eyelidHeight = '55%';
      }

      if (leftEyelidRef.current && rightEyelidRef.current) {
        leftEyelidRef.current.style.height = eyelidHeight;
        rightEyelidRef.current.style.height = eyelidHeight;
      }

      animFrameId = requestAnimationFrame(animate);
    };

    animFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameId);
  }, [cursor, characterState, isBlinking]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* --- LEFT EYE OVERLAY (Positioned behind left glass lens) --- */}
      <div className="absolute top-[32.6%] left-[45.2%] w-[4.4%] h-[4.8%] -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden flex items-center justify-center">
        {/* Pupil & Glossy Highlight */}
        <div
          ref={leftPupilRef}
          className="w-[2.2rem] h-[2.2rem] rounded-full bg-gradient-to-tr from-[#1a0f07] via-[#452410] to-[#7c3a0e] relative shadow-inner flex items-center justify-center transition-all"
        >
          {/* Dark Pupil Center */}
          <div className="w-[1.1rem] h-[1.1rem] rounded-full bg-[#050811]" />
          {/* Glossy Reflection Highlight */}
          <div className="absolute top-[18%] right-[20%] w-[0.45rem] h-[0.45rem] rounded-full bg-white opacity-90 shadow-sm" />
          <div className="absolute bottom-[22%] left-[22%] w-[0.25rem] h-[0.25rem] rounded-full bg-cyan-300 opacity-70" />
        </div>

        {/* Eyelid Mask (Blinking & Privacy Shielding) */}
        <div
          ref={leftEyelidRef}
          className="absolute top-0 left-0 right-0 bg-[#2d1e18] transition-all duration-150 ease-in-out border-b border-amber-950/60"
          style={{ height: '0%' }}
        />
      </div>

      {/* --- RIGHT EYE OVERLAY (Positioned behind right glass lens) --- */}
      <div className="absolute top-[32.6%] left-[54.8%] w-[4.4%] h-[4.8%] -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden flex items-center justify-center">
        {/* Pupil & Glossy Highlight */}
        <div
          ref={rightPupilRef}
          className="w-[2.2rem] h-[2.2rem] rounded-full bg-gradient-to-tr from-[#1a0f07] via-[#452410] to-[#7c3a0e] relative shadow-inner flex items-center justify-center transition-all"
        >
          {/* Dark Pupil Center */}
          <div className="w-[1.1rem] h-[1.1rem] rounded-full bg-[#050811]" />
          {/* Glossy Reflection Highlight */}
          <div className="absolute top-[18%] right-[20%] w-[0.45rem] h-[0.45rem] rounded-full bg-white opacity-90 shadow-sm" />
          <div className="absolute bottom-[22%] left-[22%] w-[0.25rem] h-[0.25rem] rounded-full bg-cyan-300 opacity-70" />
        </div>

        {/* Eyelid Mask (Blinking & Privacy Shielding) */}
        <div
          ref={rightEyelidRef}
          className="absolute top-0 left-0 right-0 bg-[#2d1e18] transition-all duration-150 ease-in-out border-b border-amber-950/60"
          style={{ height: '0%' }}
        />
      </div>
    </div>
  );
};
