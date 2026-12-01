import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const RobotEnvironment: React.FC = () => {
  const particlesRef = useRef<THREE.Points>(null!);
  const gridRef = useRef<THREE.GridHelper>(null!);

  useFrame((_, delta) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.03;
      particlesRef.current.rotation.x += delta * 0.01;
    }
  });

  // Generate background particles
  const particleCount = 120;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }

  return (
    <group>
      {/* Studio Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={1.4} castShadow />
      <directionalLight position={[-5, -2, -5]} intensity={0.4} color="#818cf8" />
      <pointLight position={[0, 4, 3]} intensity={1.2} color="#38bdf8" />
      <pointLight position={[0, -2, -2]} intensity={0.8} color="#a855f7" />

      {/* Holographic Floor Grid */}
      <gridHelper
        ref={gridRef}
        args={[24, 24, '#6366f1', '#1e293b']}
        position={[0, -1.35, 0]}
      />

      {/* Ambient Background Glowing Spheres */}
      <mesh position={[-4, 2, -5]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.08} />
      </mesh>

      <mesh position={[4, -1, -6]}>
        <sphereGeometry args={[3, 32, 32]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.08} />
      </mesh>

      {/* Floating Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          color="#818cf8"
          transparent
          opacity={0.6}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
