import React, { Suspense, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AICore } from './AICore';
import { OrbitalRings } from './OrbitalRings';
import { NeuralParticles } from './NeuralParticles';
import { AtmosphereEnv } from './AtmosphereEnv';
import type { AICoreState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';
import { Sparkles, Cpu } from 'lucide-react';

interface AICoreCanvasProps {
  cursor: CursorPosition;
  coreState: AICoreState;
}

// Camera parallax controller
const CameraParallax: React.FC<{ cursor: CursorPosition; isMobile: boolean }> = ({ cursor, isMobile }) => {
  useFrame((state, delta) => {
    // Offset camera slightly left on desktop so 3D scene dominates the left 60%
    const baseOffsetX = isMobile ? 0 : -0.8;
    const targetX = baseOffsetX + cursor.x * 0.4;
    const targetY = cursor.y * 0.25;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, delta * 3);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, delta * 3);
    state.camera.lookAt(baseOffsetX, 0, 0);
  });

  return null;
};

// Fallback component for WebGL unsupported browsers
const CanvasFallback: React.FC<{ coreState: AICoreState }> = ({ coreState }) => {
  const isPassword = coreState === 'PASSWORD_FOCUSED';
  const isError = coreState === 'AUTH_ERROR';
  const isSuccess = coreState === 'AUTH_SUCCESS';

  return (
    <div className="absolute inset-0 w-full h-full flex items-center justify-center p-8 select-none pointer-events-none">
      <div className="text-center space-y-4 max-w-sm">
        <div className="flex items-center justify-center gap-3">
          <div
            className={`p-5 rounded-3xl border backdrop-blur-2xl transition-all duration-700 shadow-2xl ${
              isPassword
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 scale-95'
                : isError
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-400 animate-bounce'
                : isSuccess
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 scale-110'
                : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
            }`}
          >
            <Cpu className="w-14 h-14 animate-pulse" />
          </div>
          <div className="p-4 rounded-2xl border bg-purple-500/10 border-purple-500/30 text-purple-400 backdrop-blur-2xl">
            <Sparkles className="w-8 h-8 animate-spin-slow" />
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold font-heading text-slate-100">StudyAI Intelligent Core</h3>
          <p className="text-xs text-slate-400 mt-1">
            {isPassword
              ? "🛡️ Privacy Shield Active: AI Core is turned away from your credentials."
              : isError
              ? "😔 Authentication failed. Please try again."
              : isSuccess
              ? "✨ Authentication successful! Launching study session..."
              : "Next-Generation Interactive AI Education Environment"}
          </p>
        </div>
      </div>
    </div>
  );
};

export const AICoreCanvas: React.FC<AICoreCanvasProps> = ({ cursor, coreState }) => {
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
    return <CanvasFallback coreState={coreState} />;
  }

  // 3D Object position offset: Left -1.6 on desktop, centered 0 on mobile
  const corePos: [number, number, number] = isMobile ? [0, 0.4, 0] : [-1.6, 0, 0];

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
      <Suspense fallback={<CanvasFallback coreState={coreState} />}>
        <Canvas
          camera={{ position: [isMobile ? 0 : -0.8, 0, 5.8], fov: 45 }}
          dpr={isMobile ? 1 : [1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className="w-full h-full"
        >
          <CameraParallax cursor={cursor} isMobile={isMobile} />
          <AtmosphereEnv cursor={cursor} />
          <NeuralParticles cursor={cursor} count={isMobile ? 120 : 260} />
          <group position={corePos}>
            <AICore cursor={cursor} coreState={coreState} />
            <OrbitalRings coreState={coreState} />
          </group>
        </Canvas>
      </Suspense>
    </div>
  );
};
