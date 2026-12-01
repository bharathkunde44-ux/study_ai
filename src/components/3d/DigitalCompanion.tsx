import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CompanionState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface DigitalCompanionProps {
  cursor: CursorPosition;
  companionState: CompanionState;
}

export const DigitalCompanion: React.FC<DigitalCompanionProps> = ({ cursor, companionState }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const headRef = useRef<THREE.Group>(null!);
  const leftPupilRef = useRef<THREE.Group>(null!);
  const rightPupilRef = useRef<THREE.Group>(null!);
  const leftEyelidRef = useRef<THREE.Mesh>(null!);
  const rightEyelidRef = useRef<THREE.Mesh>(null!);
  const mouthRef = useRef<THREE.Mesh>(null!);
  const leftHandRef = useRef<THREE.Mesh>(null!);
  const rightHandRef = useRef<THREE.Mesh>(null!);

  // Blinking State
  const [isBlinking, setIsBlinking] = useState(false);

  // Independent randomized blink timer
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const randomInterval = 2200 + Math.random() * 4000;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 160);
      }, randomInterval);
    };

    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Material Colors
  const bodyColor = new THREE.Color('#0f172a');
  const accentColor = new THREE.Color('#38bdf8');
  const purpleColor = new THREE.Color('#c084fc');
  const amberColor = new THREE.Color('#f59e0b');
  const errorColor = new THREE.Color('#f43f5e');
  const successColor = new THREE.Color('#10b981');

  const currentAccent = useRef(accentColor.clone());

  useFrame((state, delta) => {
    if (!groupRef.current || !headRef.current) return;

    const time = state.clock.getElapsedTime();
    const isPassword = companionState === 'PASSWORD_FOCUSED';
    const isError = companionState === 'AUTH_ERROR';
    const isSuccess = companionState === 'AUTH_SUCCESS';
    const isEmail = companionState === 'EMAIL_FOCUSED';

    // 1. Accent Color Interpolation
    let targetColor = accentColor;
    if (isPassword) targetColor = amberColor;
    else if (isError) targetColor = errorColor;
    else if (isSuccess) targetColor = successColor;
    else if (isEmail) targetColor = purpleColor;

    currentAccent.current.lerp(targetColor, delta * 4);

    // 2. Idle Floating & Breathing Motion
    const floatY = Math.sin(time * 1.8) * 0.12;
    let targetPosY = floatY;

    if (isError) targetPosY -= 0.22;
    if (isSuccess) targetPosY += Math.abs(Math.sin(time * 10)) * 0.35;

    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPosY, delta * 5);

    // 3. Head Rotation (Slight motion: 5–10 degrees, making eye pupil tracking primary!)
    let targetHeadRotY = cursor.x * 0.18;
    let targetHeadRotX = cursor.y * 0.12;
    let targetHeadRotZ = 0;

    if (isPassword) {
      // PRIVACY: Head turns away slightly (-0.7 rad)
      targetHeadRotY = -0.7;
      targetHeadRotX = -0.2;
    } else if (isError) {
      // ERROR: Head lowers disappointed
      targetHeadRotX = -0.3;
      targetHeadRotZ = Math.sin(time * 10) * 0.06;
    } else if (isSuccess) {
      // SUCCESS: Happy tilt
      targetHeadRotX = 0.15;
      targetHeadRotZ = Math.sin(time * 6) * 0.08;
    }

    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadRotY, delta * 4);
    headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetHeadRotX, delta * 4);
    headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetHeadRotZ, delta * 4);

    // 4. CONTINUOUS PUPIL EYE TRACKING (Primary Interaction Mechanism)
    // Converts cursor x & y directly into visible pupil offset inside sclera!
    let pupilOffsetX = cursor.x * 0.16;
    let pupilOffsetY = cursor.y * 0.12;

    if (isPassword) {
      pupilOffsetX = 0;
      pupilOffsetY = -0.05;
    } else if (isEmail) {
      // Look directly toward form right side
      pupilOffsetX = 0.12;
      pupilOffsetY = -0.04;
    }

    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = THREE.MathUtils.lerp(
        leftPupilRef.current.position.x,
        -0.38 + pupilOffsetX,
        delta * 12
      );
      leftPupilRef.current.position.y = THREE.MathUtils.lerp(
        leftPupilRef.current.position.y,
        0.18 + pupilOffsetY,
        delta * 12
      );

      rightPupilRef.current.position.x = THREE.MathUtils.lerp(
        rightPupilRef.current.position.x,
        0.38 + pupilOffsetX,
        delta * 12
      );
      rightPupilRef.current.position.y = THREE.MathUtils.lerp(
        rightPupilRef.current.position.y,
        0.18 + pupilOffsetY,
        delta * 12
      );
    }

    // 5. Eyelid Closure (Blinking, Password Privacy, Error Droop)
    let targetEyelidScaleY = 0.05; // Open eyes
    if (isBlinking || isPassword) {
      targetEyelidScaleY = 1.05; // Closed eyes
    } else if (isError) {
      targetEyelidScaleY = 0.6; // Drooped sad eyelids
    }

    if (leftEyelidRef.current && rightEyelidRef.current) {
      leftEyelidRef.current.scale.y = THREE.MathUtils.lerp(
        leftEyelidRef.current.scale.y,
        targetEyelidScaleY,
        delta * 18
      );
      rightEyelidRef.current.scale.y = THREE.MathUtils.lerp(
        rightEyelidRef.current.scale.y,
        targetEyelidScaleY,
        delta * 18
      );
    }

    // 6. Mouth Expression Geometry
    if (mouthRef.current) {
      if (isError) {
        mouthRef.current.rotation.z = Math.PI; // Invert to sad curve
        mouthRef.current.position.y = -0.18;
      } else if (isSuccess) {
        mouthRef.current.rotation.z = 0; // Happy curve
        mouthRef.current.scale.set(1.4, 1.4, 1.4);
        mouthRef.current.position.y = -0.14;
      } else {
        mouthRef.current.rotation.z = 0;
        mouthRef.current.scale.set(1.0, 1.0, 1.0);
        mouthRef.current.position.y = -0.16;
      }
    }

    // 7. Floating Hands Position (Password Shielding & Celebration Wave)
    if (leftHandRef.current && rightHandRef.current) {
      let targetLeftHand: [number, number, number] = [-0.95, -0.4, 0.3];
      let targetRightHand: [number, number, number] = [0.95, -0.4, 0.3];

      if (isPassword) {
        // Hands move up to cover face ("I can't see your password!")
        targetLeftHand = [-0.35, 0.25, 0.85];
        targetRightHand = [0.35, 0.25, 0.85];
      } else if (isSuccess) {
        // Hands wave high celebrating
        targetLeftHand = [-1.1, 0.6 + Math.sin(time * 10) * 0.15, 0.4];
        targetRightHand = [1.1, 0.6 - Math.sin(time * 10) * 0.15, 0.4];
      }

      leftHandRef.current.position.x = THREE.MathUtils.lerp(leftHandRef.current.position.x, targetLeftHand[0], delta * 6);
      leftHandRef.current.position.y = THREE.MathUtils.lerp(leftHandRef.current.position.y, targetLeftHand[1], delta * 6);
      leftHandRef.current.position.z = THREE.MathUtils.lerp(leftHandRef.current.position.z, targetLeftHand[2], delta * 6);

      rightHandRef.current.position.x = THREE.MathUtils.lerp(rightHandRef.current.position.x, targetRightHand[0], delta * 6);
      rightHandRef.current.position.y = THREE.MathUtils.lerp(rightHandRef.current.position.y, targetRightHand[1], delta * 6);
      rightHandRef.current.position.z = THREE.MathUtils.lerp(rightHandRef.current.position.z, targetRightHand[2], delta * 6);
    }
  });

  return (
    <group ref={groupRef} scale={[1.3, 1.3, 1.3]}>
      {/* SOFT FLOATING MASCOT BODY */}
      <mesh position={[0, -0.75, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.65, 0.5, 32, 32]} />
        <meshPhysicalMaterial
          color={bodyColor}
          roughness={0.15}
          metalness={0.4}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* CHEST EMBLEM GLOW */}
      <mesh position={[0, -0.6, 0.66]}>
        <circleGeometry args={[0.16, 32]} />
        <meshBasicMaterial color={currentAccent.current} />
      </mesh>

      {/* CHARACTER HEAD GROUP */}
      <group ref={headRef} position={[0, 0.45, 0]}>
        {/* Soft Rounded Pixar Head Shell */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.82, 32, 32]} />
          <meshPhysicalMaterial
            color={bodyColor}
            roughness={0.12}
            metalness={0.4}
            clearcoat={1.0}
            clearcoatRoughness={0.08}
          />
        </mesh>

        {/* --- LARGE EXPRESSIVE EYES (Primary Interaction Focal Point) --- */}

        {/* LEFT EYE SCLERA (WHITE GLOSSY EYEBALL) */}
        <mesh position={[-0.38, 0.18, 0.72]}>
          <sphereGeometry args={[0.26, 32, 32]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.05} clearcoat={1.0} />
        </mesh>

        {/* RIGHT EYE SCLERA (WHITE GLOSSY EYEBALL) */}
        <mesh position={[0.38, 0.18, 0.72]}>
          <sphereGeometry args={[0.26, 32, 32]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.05} clearcoat={1.0} />
        </mesh>

        {/* LEFT IRIS & PUPIL (MOVES CONTINUOUSLY WITH CURSOR TRACKING) */}
        <group ref={leftPupilRef} position={[-0.38, 0.18, 0.94]}>
          {/* Iris */}
          <mesh>
            <circleGeometry args={[0.15, 32]} />
            <meshBasicMaterial color={currentAccent.current} />
          </mesh>
          {/* Pupil Center */}
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.08, 32]} />
            <meshBasicMaterial color="#050811" />
          </mesh>
          {/* Eye Gloss Highlight */}
          <mesh position={[0.05, 0.05, 0.02]}>
            <circleGeometry args={[0.035, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* RIGHT IRIS & PUPIL (MOVES CONTINUOUSLY WITH CURSOR TRACKING) */}
        <group ref={rightPupilRef} position={[0.38, 0.18, 0.94]}>
          {/* Iris */}
          <mesh>
            <circleGeometry args={[0.15, 32]} />
            <meshBasicMaterial color={currentAccent.current} />
          </mesh>
          {/* Pupil Center */}
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.08, 32]} />
            <meshBasicMaterial color="#050811" />
          </mesh>
          {/* Eye Gloss Highlight */}
          <mesh position={[0.05, 0.05, 0.02]}>
            <circleGeometry args={[0.035, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* LEFT EYELID (For Blinking & Password Privacy Shielding) */}
        <mesh ref={leftEyelidRef} position={[-0.38, 0.22, 0.97]} scale={[1, 0.05, 1]}>
          <planeGeometry args={[0.54, 0.32]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} />
        </mesh>

        {/* RIGHT EYELID */}
        <mesh ref={rightEyelidRef} position={[0.38, 0.22, 0.97]} scale={[1, 0.05, 1]}>
          <planeGeometry args={[0.54, 0.32]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} />
        </mesh>

        {/* MOUTH EXPRESSION (Smiles on Success, Frowns on Error) */}
        <mesh ref={mouthRef} position={[0, -0.16, 0.82]}>
          <torusGeometry args={[0.1, 0.02, 16, 32, Math.PI]} />
          <meshBasicMaterial color={currentAccent.current} />
        </mesh>

        {/* GLOWING EARS / ANTENNAE */}
        <mesh position={[-0.85, 0.25, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.2]} />
          <meshStandardMaterial color={currentAccent.current} />
        </mesh>
        <mesh position={[0.85, 0.25, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.2]} />
          <meshStandardMaterial color={currentAccent.current} />
        </mesh>
      </group>

      {/* FLOATING HANDS */}
      <mesh ref={leftHandRef} position={[-0.95, -0.4, 0.3]} castShadow>
        <sphereGeometry args={[0.16, 32, 32]} />
        <meshPhysicalMaterial color={bodyColor} roughness={0.1} clearcoat={1.0} />
      </mesh>

      <mesh ref={rightHandRef} position={[0.95, -0.4, 0.3]} castShadow>
        <sphereGeometry args={[0.16, 32, 32]} />
        <meshPhysicalMaterial color={bodyColor} roughness={0.1} clearcoat={1.0} />
      </mesh>
    </group>
  );
};
