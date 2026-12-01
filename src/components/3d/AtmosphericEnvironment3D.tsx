import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotState } from '../../types/auth';

interface AtmosphericEnvironment3DProps {
  robotState: RobotState;
}

export const AtmosphericEnvironment3D: React.FC<AtmosphericEnvironment3DProps> = ({ robotState }) => {
  const pointsRef = useRef<THREE.Points>(null!);
  const lightSphere1Ref = useRef<THREE.Mesh>(null!);
  const lightSphere2Ref = useRef<THREE.Mesh>(null!);
  const floorGridRef = useRef<THREE.GridHelper>(null!);

  // Generate 400 floating glowing particles in 3D space
  const particleCount = 400;
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    }
    return pos;
  }, [particleCount]);

  // Accent Lights
  const cyanColor = new THREE.Color('#38bdf8');
  const purpleColor = new THREE.Color('#c084fc');
  const amberColor = new THREE.Color('#f59e0b');
  const errorColor = new THREE.Color('#f43f5e');
  const successColor = new THREE.Color('#10b981');

  const currColor1 = useRef(cyanColor.clone());
  const currColor2 = useRef(purpleColor.clone());

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Slow particle rotation & wave float
    if (pointsRef.current) {
      pointsRef.current.rotation.y = time * 0.03;
      pointsRef.current.rotation.x = Math.sin(time * 0.02) * 0.05;
    }

    // 2. Dynamic light sphere targets
    let target1 = cyanColor;
    let target2 = purpleColor;

    if (robotState === 'PASSWORD_FOCUSED') {
      target1 = amberColor;
      target2 = new THREE.Color('#d97706');
    } else if (robotState === 'AUTH_ERROR') {
      target1 = errorColor;
      target2 = new THREE.Color('#e11d48');
    } else if (robotState === 'AUTH_SUCCESS') {
      target1 = successColor;
      target2 = cyanColor;
    } else if (robotState === 'EMAIL_FOCUSED') {
      target1 = purpleColor;
      target2 = cyanColor;
    }

    currColor1.current.lerp(target1, delta * 4);
    currColor2.current.lerp(target2, delta * 4);

    if (lightSphere1Ref.current) {
      lightSphere1Ref.current.position.y = Math.sin(time * 0.8) * 0.5 + 1.2;
    }
    if (lightSphere2Ref.current) {
      lightSphere2Ref.current.position.y = Math.cos(time * 0.7) * 0.5 - 1.2;
    }

    if (floorGridRef.current) {
      floorGridRef.current.position.z = (time * 0.4) % 1;
    }
  });

  return (
    <group>
      {/* Dynamic Lighting Spheres in Middleground */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} />
      <pointLight position={[-3, 2, 2]} intensity={2.5} color={currColor1.current} distance={10} />
      <pointLight position={[3, -2, 2]} intensity={2.0} color={currColor2.current} distance={10} />

      {/* Volumetric Soft Aura Spheres behind elements */}
      <mesh ref={lightSphere1Ref} position={[-2.5, 1, -3]}>
        <sphereGeometry args={[2.8, 32, 32]} />
        <meshBasicMaterial color={currColor1.current} transparent opacity={0.12} />
      </mesh>

      <mesh ref={lightSphere2Ref} position={[2.5, -1, -3]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color={currColor2.current} transparent opacity={0.14} />
      </mesh>

      {/* 3D Floating Particle Cloud */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color={currColor1.current}
          transparent
          opacity={0.7}
          sizeAttenuation
        />
      </points>

      {/* Futuristic Ambient Floor Grid */}
      <gridHelper
        ref={floorGridRef}
        args={[30, 30, '#38bdf8', '#1e1b4b']}
        position={[0, -3.2, 0]}
        rotation={[0, 0, 0]}
      />
    </group>
  );
};
