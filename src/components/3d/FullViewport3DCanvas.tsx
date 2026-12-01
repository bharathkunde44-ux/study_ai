import React, { Suspense, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CuteRobotCharacter3D } from './CuteRobotCharacter3D';
import { AtmosphericEnvironment3D } from './AtmosphericEnvironment3D';
import type { RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface FullViewport3DCanvasProps {
  cursor: CursorPosition;
  robotState: RobotState;
}

// Camera Parallax Controller for subtle 3D depth movement
const CameraParallaxController: React.FC<{ cursor: CursorPosition; isMobile: boolean }> = ({
  cursor,
  isMobile,
}) => {
  useFrame((state, delta) => {
    const baseOffsetX = isMobile ? 0 : -0.6;
    const targetX = baseOffsetX + cursor.x * 0.3;
    const targetY = cursor.y * 0.2;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, delta * 3);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, delta * 3);
    state.camera.lookAt(baseOffsetX, 0, 0);
  });

  return null;
};

export const FullViewport3DCanvas: React.FC<FullViewport3DCanvasProps> = ({ cursor, robotState }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Spatial positioning in 3D world:
  // Desktop: [-1.25, -0.1, 0] (center-left position coexisting with spatial HUD on right)
  // Mobile: [0, 0.45, 0] (center top)
  const robotPosition: [number, number, number] = isMobile ? [0, 0.5, 0] : [-1.25, -0.1, 0];

  return (
    <div className="fixed inset-0 w-full h-full select-none pointer-events-none z-0 overflow-hidden bg-[#060913]">
      <Suspense fallback={null}>
        <Canvas
          camera={{ position: [isMobile ? 0 : -0.6, 0, 5.2], fov: 46 }}
          dpr={isMobile ? 1 : [1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className="w-full h-full"
        >
          <CameraParallaxController cursor={cursor} isMobile={isMobile} />
          <AtmosphericEnvironment3D robotState={robotState} />
          <group position={robotPosition}>
            <CuteRobotCharacter3D cursor={cursor} robotState={robotState} />
          </group>
        </Canvas>
      </Suspense>

      {/* Atmospheric Glow Backdrop Gradients */}
      <div className="absolute inset-0 bg-radial from-transparent via-[#060913]/40 to-[#060913] pointer-events-none" />
    </div>
  );
};
