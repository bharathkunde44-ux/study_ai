import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface AtmosphereEnvProps {
  cursor: CursorPosition;
}

export const AtmosphereEnv: React.FC<AtmosphereEnvProps> = ({ cursor }) => {
  const lightRef = useRef<THREE.PointLight>(null!);

  useFrame((_, delta) => {
    if (lightRef.current) {
      const targetX = cursor.x * 4;
      const targetY = cursor.y * 3 + 2;

      lightRef.current.position.x = THREE.MathUtils.lerp(lightRef.current.position.x, targetX, delta * 3);
      lightRef.current.position.y = THREE.MathUtils.lerp(lightRef.current.position.y, targetY, delta * 3);
    }
  });

  return (
    <group>
      {/* Background Depth Fog */}
      <fog attach="fog" args={['#080c14', 6, 18]} />

      {/* Ambient & Key Lights */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[6, 8, 6]} intensity={1.2} />
      <directionalLight position={[-6, -4, -6]} intensity={0.4} color="#818cf8" />

      {/* Dynamic Cursor Light Point */}
      <pointLight ref={lightRef} position={[0, 2, 4]} intensity={2.0} color="#38bdf8" />
      <pointLight position={[-3, -2, -2]} intensity={1.0} color="#c084fc" />
    </group>
  );
};
