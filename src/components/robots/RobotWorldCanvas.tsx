import React, { Suspense, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RobotGroup } from './RobotGroup';
import { RobotEnvironment } from './RobotEnvironment';
import type { RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';
import { Sparkles, Bot } from 'lucide-react';

interface RobotWorldCanvasProps {
  cursor: CursorPosition;
  robotState: RobotState;
}

// Camera parallax component
const CameraController: React.FC<{ cursor: CursorPosition }> = ({ cursor }) => {
  useFrame((state, delta) => {
    // Subtle camera parallax based on cursor
    const targetX = cursor.x * 0.4;
    const targetY = cursor.y * 0.2;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, delta * 3);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, delta * 3);
    state.camera.lookAt(0, 0, 0);
  });

  return null;
};

// CSS Fallback when WebGL is unavailable
const RobotWorldFallback: React.FC<{ robotState: RobotState }> = ({ robotState }) => {
  const isPasswordView = robotState === 'PASSWORD_FOCUSED';
  const isErrorView = robotState === 'AUTH_ERROR';
  const isSuccessView = robotState === 'AUTH_SUCCESS';

  return (
    <div className="relative w-full h-full flex items-center justify-center p-8 select-none">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-4">
          <div className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-500 shadow-2xl ${
            isPasswordView ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 rotate-12' :
            isErrorView ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 -rotate-12' :
            isSuccessView ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 scale-110' :
            'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
          }`}>
            <Bot className="w-12 h-12 animate-pulse" />
          </div>
          <div className="p-4 rounded-2xl border bg-purple-500/10 border-purple-500/30 text-purple-400 backdrop-blur-xl shadow-2xl">
            <Sparkles className="w-10 h-10 animate-spin-slow" />
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold font-heading text-slate-100">StudyAI 3D Companions</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
            {isPasswordView ? "🙈 We're turning away while you enter your password!" :
             isErrorView ? "😔 Oops! That password didn't match." :
             isSuccessView ? "🎉 Welcome back! Preparing your study space..." :
             "Interactive 3D AI companion team ready to assist your study session."}
          </p>
        </div>
      </div>
    </div>
  );
};

export const RobotWorldCanvas: React.FC<RobotWorldCanvasProps> = ({ cursor, robotState }) => {
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebGLSupported(false);
    } catch {
      setWebGLSupported(false);
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!webGLSupported) {
    return <RobotWorldFallback robotState={robotState} />;
  }

  return (
    <div className="relative w-full h-full min-h-[300px] sm:min-h-[450px]">
      <Suspense fallback={<RobotWorldFallback robotState={robotState} />}>
        <Canvas
          camera={{ position: [0, 0.2, 5.5], fov: 45 }}
          dpr={isMobile ? 1 : [1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className="w-full h-full"
        >
          <CameraController cursor={cursor} />
          <RobotEnvironment />
          <RobotGroup cursor={cursor} robotState={robotState} isMobile={isMobile} />
        </Canvas>
      </Suspense>
    </div>
  );
};
