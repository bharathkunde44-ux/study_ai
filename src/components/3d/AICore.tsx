import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AICoreState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface AICoreProps {
  cursor: CursorPosition;
  coreState: AICoreState;
}

export const AICore: React.FC<AICoreProps> = ({ cursor, coreState }) => {
  const outerGroupRef = useRef<THREE.Group>(null!);
  const innerCoreRef = useRef<THREE.Mesh>(null!);
  const outerShellRef = useRef<THREE.Mesh>(null!);
  const haloRef = useRef<THREE.Mesh>(null!);

  // Colors
  const cyanColor = new THREE.Color('#38bdf8');
  const indigoColor = new THREE.Color('#818cf8');
  const purpleColor = new THREE.Color('#c084fc');
  const amberPrivacyColor = new THREE.Color('#f59e0b');
  const errorColor = new THREE.Color('#f43f5e');
  const successColor = new THREE.Color('#10b981');

  const currentGlowColor = useRef(cyanColor.clone());

  useFrame((state, delta) => {
    if (!outerGroupRef.current || !innerCoreRef.current || !outerShellRef.current) return;

    const time = state.clock.getElapsedTime();
    const isPassword = coreState === 'PASSWORD_FOCUSED';
    const isError = coreState === 'AUTH_ERROR';
    const isSuccess = coreState === 'AUTH_SUCCESS';
    const isAuth = coreState === 'AUTHENTICATING';

    // 1. Target Color Interpolation
    let targetColor = cyanColor;
    if (isPassword) targetColor = amberPrivacyColor;
    else if (isError) targetColor = errorColor;
    else if (isSuccess) targetColor = successColor;
    else if (isAuth) targetColor = purpleColor;

    currentGlowColor.current.lerp(targetColor, delta * 3);

    // 2. Core Floating Y Translation
    let floatY = Math.sin(time * 1.5) * 0.12;
    if (isError) floatY -= 0.25;
    if (isSuccess) floatY += Math.abs(Math.sin(time * 8)) * 0.3;

    outerGroupRef.current.position.y = THREE.MathUtils.lerp(
      outerGroupRef.current.position.y,
      floatY,
      delta * 4
    );

    // 3. Core Orientation Tilt & Cursor Tracking
    let targetRotY = cursor.x * 0.7;
    let targetRotX = cursor.y * 0.4;
    let targetRotZ = 0;

    if (isPassword) {
      // PRIVACY: Turn face away smoothly (-1.2 rad)
      targetRotY = -1.2;
      targetRotX = -0.3;
    } else if (isError) {
      // ERROR: Lower tilt & sad shake
      targetRotX = -0.3;
      targetRotZ = Math.sin(time * 12) * 0.08;
    } else if (isSuccess) {
      // SUCCESS: Celebratory rotation nod
      targetRotX = 0.2;
      targetRotZ = Math.sin(time * 6) * 0.1;
    }

    outerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      outerGroupRef.current.rotation.y,
      targetRotY,
      delta * 4
    );
    outerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      outerGroupRef.current.rotation.x,
      targetRotX,
      delta * 4
    );
    outerGroupRef.current.rotation.z = THREE.MathUtils.lerp(
      outerGroupRef.current.rotation.z,
      targetRotZ,
      delta * 4
    );

    // 4. Shell & Core Internal Rotation
    const spinSpeed = isAuth ? 2.5 : isPassword ? 0.3 : 1.0;
    innerCoreRef.current.rotation.y += delta * 0.6 * spinSpeed;
    innerCoreRef.current.rotation.x += delta * 0.3 * spinSpeed;

    outerShellRef.current.rotation.y -= delta * 0.4 * spinSpeed;
    outerShellRef.current.rotation.z += delta * 0.2 * spinSpeed;

    // 5. Emissive Intensity Adjustment (Password Privacy Dims Glow)
    const innerMat = innerCoreRef.current.material as THREE.MeshStandardMaterial;
    const outerMat = outerShellRef.current.material as THREE.MeshPhysicalMaterial;

    if (innerMat && outerMat) {
      const targetEmissive = isPassword ? 0.2 : isSuccess ? 2.5 : isAuth ? 1.8 : 1.1;
      innerMat.emissive = currentGlowColor.current;
      innerMat.emissiveIntensity = THREE.MathUtils.lerp(
        innerMat.emissiveIntensity,
        targetEmissive,
        delta * 5
      );
      outerMat.color = currentGlowColor.current;
    }

    if (haloRef.current) {
      haloRef.current.scale.setScalar(1.3 + Math.sin(time * 3) * 0.08);
    }
  });

  return (
    <group ref={outerGroupRef}>
      {/* Outer Crystalline / Geodesic Translucent Glass Shell */}
      <mesh ref={outerShellRef} scale={1.4}>
        <icosahedronGeometry args={[1, 2]} />
        <meshPhysicalMaterial
          color={currentGlowColor.current}
          transmission={0.88}
          roughness={0.12}
          metalness={0.1}
          thickness={1.4}
          ior={1.35}
          transparent={true}
          opacity={0.85}
        />
      </mesh>

      {/* Inner Glowing AI Core Matrix */}
      <mesh ref={innerCoreRef} scale={0.78}>
        <octahedronGeometry args={[1, 3]} />
        <meshStandardMaterial
          color={indigoColor}
          emissive={cyanColor}
          emissiveIntensity={1.1}
          roughness={0.2}
          metalness={0.8}
          wireframe={false}
        />
      </mesh>

      {/* Halo Glow Ring */}
      <mesh ref={haloRef} scale={1.3}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color={currentGlowColor.current}
          transparent={true}
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};
