import React, { useEffect, useRef, useState } from 'react';
import type { RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface VisorEyeLayerProps {
  cursor: CursorPosition;
  robotState: RobotState;
}

export const VisorEyeLayer: React.FC<VisorEyeLayerProps> = ({ cursor, robotState }) => {
  const [isBlinking, setIsBlinking] = useState(false);

  // Smooth lerped pupil positions
  const currentPupilX = useRef(0);
  const currentPupilY = useRef(0);
  const eyesGroupRef = useRef<HTMLDivElement>(null);
  const leftEyelidRef = useRef<HTMLDivElement>(null);
  const rightEyelidRef = useRef<HTMLDivElement>(null);

  // Randomized natural blinking loop
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const randomInterval = 2400 + Math.random() * 4000;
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

  // RequestAnimationFrame 60fps lerp loop for pupil cursor tracking across 100vw x 100vh
  useEffect(() => {
    let animFrameId: number;

    const animate = () => {
      const isPassword = robotState === 'PASSWORD_FOCUSED';
      const isEmail = robotState === 'EMAIL_FOCUSED';
      const isError = robotState === 'AUTH_ERROR';

      // Calculate Target Pupil Offset across entire viewport (-1 to 1)
      let targetX = cursor.x * 16; // max 16px horizontal
      let targetY = cursor.y * 11; // max 11px vertical

      if (isPassword) {
        targetX = -14;
        targetY = 6;
      } else if (isEmail) {
        // Look attentively right toward form
        targetX = 12;
        targetY = 2;
      } else if (isError) {
        targetX = 0;
        targetY = 9;
      }

      // Smooth lerp (0.14 factor)
      currentPupilX.current += (targetX - currentPupilX.current) * 0.14;
      currentPupilY.current += (targetY - currentPupilY.current) * 0.14;

      if (eyesGroupRef.current) {
        eyesGroupRef.current.style.transform = `translate(${currentPupilX.current}px, ${currentPupilY.current}px)`;
      }

      // Eyelid Height Adjustments (Blinking, Password Privacy, Error Droop)
      let eyelidHeight = '0%';
      if (isBlinking || isPassword) {
        eyelidHeight = '100%';
      } else if (isError) {
        eyelidHeight = '60%';
      }

      if (leftEyelidRef.current && rightEyelidRef.current) {
        leftEyelidRef.current.style.height = eyelidHeight;
        rightEyelidRef.current.style.height = eyelidHeight;
      }

      animFrameId = requestAnimationFrame(animate);
    };

    animFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameId);
  }, [cursor, robotState, isBlinking]);

  const isSuccess = robotState === 'AUTH_SUCCESS';
  const isError = robotState === 'AUTH_ERROR';

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* --- VISOR EYE & SMILE GROUP (Aligned over robot black face screen) --- */}
      <div className="absolute top-[23.6%] left-[50%] w-[18%] h-[12%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center">
        {/* Glowing Eyes Container */}
        <div ref={eyesGroupRef} className="flex items-center justify-between w-full px-2 transition-all">
          {/* LEFT EYE */}
          <div className="relative w-[2.2rem] h-[2.5rem] rounded-2xl bg-cyan-400 shadow-[0_0_18px_#38bdf8] flex items-center justify-center overflow-hidden">
            {/* Eye Pupil Core */}
            <div className="w-[1.2rem] h-[1.5rem] rounded-xl bg-[#0369a1]" />
            {/* Eyelid Mask */}
            <div
              ref={leftEyelidRef}
              className="absolute top-0 left-0 right-0 bg-[#070a12] transition-all duration-150 ease-in-out"
              style={{ height: '0%' }}
            />
          </div>

          {/* RIGHT EYE */}
          <div className="relative w-[2.2rem] h-[2.5rem] rounded-2xl bg-cyan-400 shadow-[0_0_18px_#38bdf8] flex items-center justify-center overflow-hidden">
            {/* Eye Pupil Core */}
            <div className="w-[1.2rem] h-[1.5rem] rounded-xl bg-[#0369a1]" />
            {/* Eyelid Mask */}
            <div
              ref={rightEyelidRef}
              className="absolute top-0 left-0 right-0 bg-[#070a12] transition-all duration-150 ease-in-out"
              style={{ height: '0%' }}
            />
          </div>
        </div>

        {/* SMILE ARC ON VISOR */}
        <div className="mt-1 transition-all">
          <svg className="w-8 h-3 text-cyan-300 drop-shadow-[0_0_8px_#38bdf8]" viewBox="0 0 24 12">
            <path
              d={isError ? "M 4 10 Q 12 2 20 10" : isSuccess ? "M 2 3 Q 12 11 22 3" : "M 4 3 Q 12 9 20 3"}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
