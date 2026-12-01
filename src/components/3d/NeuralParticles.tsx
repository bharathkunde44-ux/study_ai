import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface NeuralParticlesProps {
  cursor: CursorPosition;
  count?: number;
}

export const NeuralParticles: React.FC<NeuralParticlesProps> = ({ cursor, count = 240 }) => {
  const pointsBgRef = useRef<THREE.Points>(null!);
  const pointsFgRef = useRef<THREE.Points>(null!);

  // Generate multi-depth particle positions
  const [bgPositions, fgPositions] = useMemo(() => {
    const bgPos = new Float32Array(count * 3);
    const fgPos = new Float32Array((count / 2) * 3);

    for (let i = 0; i < count; i++) {
      bgPos[i * 3] = (Math.random() - 0.5) * 18;
      bgPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      bgPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }

    for (let i = 0; i < count / 2; i++) {
      fgPos[i * 3] = (Math.random() - 0.5) * 12;
      fgPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      fgPos[i * 3 + 2] = (Math.random() - 0.5) * 4 + 1;
    }

    return [bgPos, fgPos];
  }, [count]);

  useFrame((_, delta) => {
    // Parallax background vs foreground movement
    if (pointsBgRef.current) {
      pointsBgRef.current.rotation.y += delta * 0.02;
      pointsBgRef.current.position.x = THREE.MathUtils.lerp(
        pointsBgRef.current.position.x,
        cursor.x * 0.3,
        delta * 2
      );
      pointsBgRef.current.position.y = THREE.MathUtils.lerp(
        pointsBgRef.current.position.y,
        cursor.y * 0.2,
        delta * 2
      );
    }

    if (pointsFgRef.current) {
      pointsFgRef.current.rotation.y -= delta * 0.04;
      pointsFgRef.current.position.x = THREE.MathUtils.lerp(
        pointsFgRef.current.position.x,
        cursor.x * 0.8,
        delta * 4
      );
      pointsFgRef.current.position.y = THREE.MathUtils.lerp(
        pointsFgRef.current.position.y,
        cursor.y * 0.5,
        delta * 4
      );
    }
  });

  return (
    <group>
      {/* Background Particles */}
      <points ref={pointsBgRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bgPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.045}
          color="#38bdf8"
          transparent
          opacity={0.5}
          sizeAttenuation
        />
      </points>

      {/* Foreground Particles with dynamic Parallax */}
      <points ref={pointsFgRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[fgPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.065}
          color="#c084fc"
          transparent
          opacity={0.7}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
