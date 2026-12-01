import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AICoreState } from '../../types/auth';

interface OrbitalRingsProps {
  coreState: AICoreState;
}

export const OrbitalRings: React.FC<OrbitalRingsProps> = ({ coreState }) => {
  const ring1Ref = useRef<THREE.Mesh>(null!);
  const ring2Ref = useRef<THREE.Mesh>(null!);
  const ring3Ref = useRef<THREE.Mesh>(null!);

  const cyanColor = new THREE.Color('#38bdf8');
  const purpleColor = new THREE.Color('#c084fc');
  const amberColor = new THREE.Color('#f59e0b');
  const currentColor = useRef(cyanColor.clone());

  useFrame((state, delta) => {
    if (!ring1Ref.current || !ring2Ref.current || !ring3Ref.current) return;

    const time = state.clock.getElapsedTime();
    const isPassword = coreState === 'PASSWORD_FOCUSED';
    const isSuccess = coreState === 'AUTH_SUCCESS';
    const isAuth = coreState === 'AUTHENTICATING';

    // Target color
    const targetColor = isPassword ? amberColor : isAuth ? purpleColor : cyanColor;
    currentColor.current.lerp(targetColor, delta * 3);

    // Target Scale & Radius (Password Privacy Collapses Rings into Shield)
    let targetScale1 = 2.1;
    let targetScale2 = 2.6;
    let targetScale3 = 3.2;

    if (isPassword) {
      // Collapse into protective cage shield around core
      targetScale1 = 1.45;
      targetScale2 = 1.55;
      targetScale3 = 1.65;
    } else if (isSuccess) {
      // Expand outward celebratory burst
      targetScale1 = 2.8;
      targetScale2 = 3.4;
      targetScale3 = 4.0;
    }

    ring1Ref.current.scale.setScalar(THREE.MathUtils.lerp(ring1Ref.current.scale.x, targetScale1, delta * 4));
    ring2Ref.current.scale.setScalar(THREE.MathUtils.lerp(ring2Ref.current.scale.x, targetScale2, delta * 4));
    ring3Ref.current.scale.setScalar(THREE.MathUtils.lerp(ring3Ref.current.scale.x, targetScale3, delta * 4));

    // Rotation speeds
    const speed = isAuth ? 2.5 : isPassword ? 0.3 : 1.0;

    ring1Ref.current.rotation.x = time * 0.4 * speed;
    ring1Ref.current.rotation.y = time * 0.3 * speed;

    ring2Ref.current.rotation.x = -time * 0.3 * speed;
    ring2Ref.current.rotation.z = time * 0.5 * speed;

    ring3Ref.current.rotation.y = -time * 0.5 * speed;
    ring3Ref.current.rotation.z = -time * 0.2 * speed;
  });

  return (
    <group>
      {/* Ring 1 - Inner Orbital */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1, 0.015, 16, 100]} />
        <meshStandardMaterial
          color={currentColor.current}
          emissive={currentColor.current}
          emissiveIntensity={0.6}
          wireframe={true}
          transparent={true}
          opacity={0.7}
        />
      </mesh>

      {/* Ring 2 - Mid Orbital */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1, 0.012, 16, 100]} />
        <meshStandardMaterial
          color={currentColor.current}
          emissive={currentColor.current}
          emissiveIntensity={0.5}
          wireframe={true}
          transparent={true}
          opacity={0.6}
        />
      </mesh>

      {/* Ring 3 - Outer Orbital */}
      <mesh ref={ring3Ref}>
        <torusGeometry args={[1, 0.01, 16, 100]} />
        <meshStandardMaterial
          color={currentColor.current}
          emissive={currentColor.current}
          emissiveIntensity={0.4}
          wireframe={true}
          transparent={true}
          opacity={0.5}
        />
      </mesh>
    </group>
  );
};
