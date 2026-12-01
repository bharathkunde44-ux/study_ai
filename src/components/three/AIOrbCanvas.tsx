import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { FloatingOrb } from './FloatingOrb';
import { ParticleField } from './ParticleField';
import { CanvasFallback } from './CanvasFallback';
import type { PersonalityMode } from '../../types';

interface AIOrbCanvasProps {
  persona: PersonalityMode;
  isStreaming?: boolean;
}

// Simple Error Boundary for WebGL initialization failures
class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('WebGL Context Warning/Error, falling back to CSS Orb:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const AIOrbCanvas: React.FC<AIOrbCanvasProps> = ({ persona, isStreaming = false }) => {
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detect mobile device to adjust particle count
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Check basic WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
      }
    } catch {
      setWebGLSupported(false);
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!webGLSupported) {
    return <CanvasFallback persona={persona} />;
  }

  return (
    <div className="relative w-full h-[220px] sm:h-[260px] flex items-center justify-center pointer-events-none select-none">
      {/* Background ambient lighting blur */}
      <div
        className={`absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full filter blur-3xl opacity-50 transition-all duration-700 ${
          persona === 'Friendly'
            ? 'bg-cyan-500/30'
            : 'bg-purple-600/30'
        }`}
      />

      <WebGLErrorBoundary fallback={<CanvasFallback persona={persona} />}>
        <Suspense fallback={<CanvasFallback persona={persona} />}>
          <Canvas
            camera={{ position: [0, 0, 5], fov: 50 }}
            dpr={isMobile ? 1 : [1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="w-full h-full"
          >
            <FloatingOrb persona={persona} isStreaming={isStreaming} />
            <ParticleField count={isMobile ? 40 : 80} persona={persona} />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
};
