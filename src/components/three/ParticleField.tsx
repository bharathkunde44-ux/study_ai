import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PersonalityMode } from '../../types';

interface ParticleFieldProps {
  count?: number;
  persona: PersonalityMode;
}

export const ParticleField: React.FC<ParticleFieldProps> = ({ count = 80, persona }) => {
  const pointsRef = useRef<THREE.Points>(null!);

  const particleColor = persona === 'Friendly' ? '#38bdf8' : '#c084fc';

  // Generate particle positions in a 3D sphere
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const baseColor = new THREE.Color(particleColor);

    for (let i = 0; i < count; i++) {
      const radius = 2.5 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);

      col[i * 3] = baseColor.r + (Math.random() - 0.5) * 0.2;
      col[i * 3 + 1] = baseColor.g + (Math.random() - 0.5) * 0.2;
      col[i * 3 + 2] = baseColor.b + (Math.random() - 0.5) * 0.2;
    }
    return [pos, col];
  }, [count, particleColor]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.05;
      pointsRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors={true}
        transparent={true}
        opacity={0.7}
        sizeAttenuation={true}
      />
    </points>
  );
};
