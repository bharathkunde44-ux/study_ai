import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotPersonality, RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface RobotProps {
  personality: RobotPersonality;
  cursor: CursorPosition;
  robotState: RobotState;
}

export const Robot: React.FC<RobotProps> = ({ personality, cursor, robotState }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const headRef = useRef<THREE.Group>(null!);
  const leftEyeRef = useRef<THREE.Mesh>(null!);
  const rightEyeRef = useRef<THREE.Mesh>(null!);
  const leftArmRef = useRef<THREE.Mesh>(null!);
  const rightArmRef = useRef<THREE.Mesh>(null!);

  // Blinking State
  const [isBlinking, setIsBlinking] = useState(false);

  // Independent randomized blink timer for each robot
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const randomInterval = 2500 + Math.random() * 4000;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, randomInterval);
    };

    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Material & Color Setup
  const primaryColor = new THREE.Color(personality.primaryColor);
  const eyeColor = new THREE.Color(personality.eyeColor);
  const glowColor = new THREE.Color(personality.glowColor);

  useFrame((state, delta) => {
    if (!groupRef.current || !headRef.current) return;

    const time = state.clock.getElapsedTime();
    const isPasswordView = robotState === 'PASSWORD_FOCUSED';
    const isErrorView = robotState === 'AUTH_ERROR';
    const isSuccessView = robotState === 'AUTH_SUCCESS';
    const isAuthenticating = robotState === 'AUTHENTICATING';

    // 1. Idle Floating / Breathing Motion
    const idleFloat = Math.sin(time * 2 + personality.position[0]) * 0.08;
    const idleBreathing = Math.sin(time * 3) * 0.02;

    let targetPosY = personality.position[1] + idleFloat;

    // Celebration Jump on Success
    if (isSuccessView) {
      targetPosY += Math.abs(Math.sin(time * 10)) * 0.35;
    }

    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPosY, delta * 5);

    // 2. Head Rotation Tracking Logic
    let targetHeadRotX = 0;
    let targetHeadRotY = 0;
    let targetHeadRotZ = 0;

    if (isPasswordView) {
      // PASSWORD PRIVACY: Head turns away from form (look away left/right based on position)
      targetHeadRotY = personality.position[0] > 0 ? 1.3 : -1.3;
      targetHeadRotX = -0.2;
    } else if (isErrorView) {
      // AUTH ERROR: Head lowers disappointed, small sad shake
      targetHeadRotX = -0.35;
      targetHeadRotZ = Math.sin(time * 12) * 0.08;
    } else if (isSuccessView) {
      // AUTH SUCCESS: Head raises happy, nods
      targetHeadRotX = 0.2;
      targetHeadRotZ = Math.sin(time * 8) * 0.1;
    } else if (isAuthenticating) {
      // AUTHENTICATING: Curious tilt
      targetHeadRotZ = 0.15;
      targetHeadRotX = 0.1;
    } else {
      // IDLE / CURSOR TRACKING: Head follows cursor smoothly
      targetHeadRotY = cursor.x * 0.45;
      targetHeadRotX = cursor.y * 0.25;
    }

    // Clamp head rotations for mechanical realism
    targetHeadRotY = THREE.MathUtils.clamp(targetHeadRotY, -0.9, 0.9);
    targetHeadRotX = THREE.MathUtils.clamp(targetHeadRotX, -0.4, 0.4);

    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadRotY, delta * 4);
    headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetHeadRotX, delta * 4);
    headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetHeadRotZ, delta * 4);

    // 3. Eye Cursor Tracking & Scale (Blinking & Privacy)
    let targetEyeScaleY = isBlinking || isPasswordView ? 0.05 : 1.0;
    if (isErrorView) targetEyeScaleY = 0.3; // Sad squint

    let targetEyeOffsetX = cursor.x * 0.08;
    let targetEyeOffsetY = cursor.y * 0.05;

    if (isPasswordView) {
      targetEyeOffsetX = 0;
      targetEyeOffsetY = 0;
    }

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, targetEyeScaleY, delta * 15);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, targetEyeScaleY, delta * 15);

      leftEyeRef.current.position.x = -0.22 + targetEyeOffsetX;
      rightEyeRef.current.position.x = 0.22 + targetEyeOffsetX;
      leftEyeRef.current.position.y = 0.1 + targetEyeOffsetY;
      rightEyeRef.current.position.y = 0.1 + targetEyeOffsetY;
    }

    // 4. Arms Animation
    if (leftArmRef.current && rightArmRef.current) {
      let leftArmRotZ = 0.2 + idleBreathing;
      let rightArmRotZ = -0.2 - idleBreathing;

      if (isPasswordView) {
        // Arms shield body/face slightly
        leftArmRotZ = 0.8;
        rightArmRotZ = -0.8;
      } else if (isSuccessView) {
        // Arms wave up celebrating
        leftArmRotZ = 1.4 + Math.sin(time * 10) * 0.2;
        rightArmRotZ = -1.4 - Math.sin(time * 10) * 0.2;
      }

      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, leftArmRotZ, delta * 5);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rightArmRotZ, delta * 5);
    }
  });

  const scale = personality.scale || 1;

  return (
    <group
      ref={groupRef}
      position={personality.position}
      scale={[scale, scale, scale]}
    >
      {/* ROBOT BODY */}
      <mesh position={[0, -0.6, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.5, 0.4, 16, 32]} />
        <meshPhysicalMaterial
          color={primaryColor}
          roughness={0.15}
          metalness={0.6}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* CHEST GLOW LED */}
      <mesh position={[0, -0.5, 0.51]}>
        <circleGeometry args={[0.12, 32]} />
        <meshBasicMaterial color={glowColor} />
      </mesh>

      {/* ROBOT HEAD GROUP */}
      <group ref={headRef} position={[0, 0.3, 0]}>
        {/* Head Shell */}
        <mesh castShadow receiveShadow>
          {personality.headShape === 'box' ? (
            <boxGeometry args={[0.9, 0.75, 0.8]} />
          ) : personality.headShape === 'oval' ? (
            <sphereGeometry args={[0.55, 32, 32]} />
          ) : (
            <sphereGeometry args={[0.5, 32, 32]} />
          )}
          <meshPhysicalMaterial
            color={primaryColor}
            roughness={0.1}
            metalness={0.7}
            clearcoat={1.0}
          />
        </mesh>

        {/* Visor Screen Face Panel */}
        <mesh position={[0, 0.05, 0.42]}>
          <planeGeometry args={[0.7, 0.45]} />
          <meshStandardMaterial
            color="#050811"
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>

        {/* LEFT EYE */}
        <mesh ref={leftEyeRef} position={[-0.22, 0.1, 0.46]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshBasicMaterial color={eyeColor} />
        </mesh>

        {/* RIGHT EYE */}
        <mesh ref={rightEyeRef} position={[0.22, 0.1, 0.46]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshBasicMaterial color={eyeColor} />
        </mesh>

        {/* ANTENNA / EARS */}
        {personality.hasAntenna && (
          <group position={[0, 0.55, 0]}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.2, 16]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshBasicMaterial color={glowColor} />
            </mesh>
          </group>
        )}

        {personality.hasEars && (
          <>
            <mesh position={[-0.52, 0.1, 0]}>
              <boxGeometry args={[0.08, 0.2, 0.2]} />
              <meshStandardMaterial color={glowColor} />
            </mesh>
            <mesh position={[0.52, 0.1, 0]}>
              <boxGeometry args={[0.08, 0.2, 0.2]} />
              <meshStandardMaterial color={glowColor} />
            </mesh>
          </>
        )}
      </group>

      {/* LEFT ARM */}
      <mesh ref={leftArmRef} position={[-0.65, -0.5, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.4, 8, 16]} />
        <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.5} />
      </mesh>

      {/* RIGHT ARM */}
      <mesh ref={rightArmRef} position={[0.65, -0.5, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.4, 8, 16]} />
        <meshStandardMaterial color={primaryColor} roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  );
};
