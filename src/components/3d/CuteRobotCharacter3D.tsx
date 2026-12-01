import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface CuteRobotCharacter3DProps {
  cursor: CursorPosition;
  robotState: RobotState;
}

export const CuteRobotCharacter3D: React.FC<CuteRobotCharacter3DProps> = ({ cursor, robotState }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const bodyRef = useRef<THREE.Group>(null!);
  const headRef = useRef<THREE.Group>(null!);
  const leftPupilRef = useRef<THREE.Group>(null!);
  const rightPupilRef = useRef<THREE.Group>(null!);
  const leftEyelidRef = useRef<THREE.Mesh>(null!);
  const rightEyelidRef = useRef<THREE.Mesh>(null!);
  const mouthRef = useRef<THREE.Mesh>(null!);
  const leftHandRef = useRef<THREE.Group>(null!);
  const rightHandRef = useRef<THREE.Group>(null!);
  const chestCoreRef = useRef<THREE.Mesh>(null!);

  // Autonomous Blinking State
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const randomInterval = 2500 + Math.random() * 3500;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 180);
      }, randomInterval);
    };

    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Material Colors
  const whiteCeramic = new THREE.Color('#f8fafc');
  const darkIndigo = new THREE.Color('#1e1b4b');
  const cyanAccent = new THREE.Color('#38bdf8');
  const purpleAccent = new THREE.Color('#c084fc');
  const amberAccent = new THREE.Color('#f59e0b');
  const errorAccent = new THREE.Color('#f43f5e');
  const successAccent = new THREE.Color('#10b981');

  const currentAccent = useRef(cyanAccent.clone());

  useFrame((state, delta) => {
    if (!groupRef.current || !headRef.current) return;

    const time = state.clock.getElapsedTime();
    const isPassword = robotState === 'PASSWORD_FOCUSED';
    const isError = robotState === 'AUTH_ERROR';
    const isSuccess = robotState === 'AUTH_SUCCESS';
    const isEmail = robotState === 'EMAIL_FOCUSED';
    const isAuth = robotState === 'AUTHENTICATING';

    // 1. Accent Color Smooth Transition
    let targetColor = cyanAccent;
    if (isPassword) targetColor = amberAccent;
    else if (isError) targetColor = errorAccent;
    else if (isSuccess) targetColor = successAccent;
    else if (isEmail) targetColor = purpleAccent;
    else if (isAuth) targetColor = cyanAccent;

    currentAccent.current.lerp(targetColor, delta * 5);

    // 2. Idle Floating & Physical Breathing Motion
    const floatY = Math.sin(time * 1.9) * 0.12;
    let targetPosY = floatY;

    if (isError) targetPosY -= 0.25; // Droop down disappointed
    if (isSuccess) targetPosY += 0.25 + Math.abs(Math.sin(time * 8)) * 0.3; // Bounce with joy
    if (isAuth) targetPosY += Math.sin(time * 15) * 0.04; // Rapid scanning vibration

    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPosY, delta * 5);

    // 3. Head & Body Rotation Hierarchy
    // Head Yaw & Pitch from mouse cursor
    let targetHeadRotY = cursor.x * 0.32;
    let targetHeadRotX = cursor.y * 0.22;
    let targetHeadRotZ = 0;

    let targetBodyRotY = cursor.x * 0.12;
    let targetBodyRotX = cursor.y * 0.08;

    if (isPassword) {
      // PRIVACY MODE: Robot turns face & body AWAY to the left/down ("I won't look!")
      targetHeadRotY = -0.75;
      targetHeadRotX = -0.22;
      targetHeadRotZ = -0.1;
      targetBodyRotY = -0.4;
    } else if (isError) {
      // ERROR MODE: Head droops down disappointed
      targetHeadRotX = -0.38;
      targetHeadRotZ = Math.sin(time * 10) * 0.06;
      targetBodyRotX = -0.15;
    } else if (isSuccess) {
      // SUCCESS MODE: Joyful head tilt
      targetHeadRotX = 0.22;
      targetHeadRotZ = Math.sin(time * 6) * 0.1;
      targetBodyRotX = 0.05;
    } else if (isEmail) {
      // EMAIL FOCUS: Look attentive toward spatial form on right
      targetHeadRotY = 0.28;
      targetHeadRotX = 0.05;
    }

    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadRotY, delta * 5);
    headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetHeadRotX, delta * 5);
    headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetHeadRotZ, delta * 5);

    if (bodyRef.current) {
      bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, targetBodyRotY, delta * 4);
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, targetBodyRotX, delta * 4);
    }

    // 4. CONTINUOUS EYE PUPIL TRACKING (Primary Focal Interactive System)
    let pupilOffsetX = cursor.x * 0.18;
    let pupilOffsetY = cursor.y * 0.14;

    if (isPassword) {
      pupilOffsetX = -0.05;
      pupilOffsetY = -0.08;
    } else if (isEmail) {
      pupilOffsetX = 0.14;
      pupilOffsetY = 0.02;
    }

    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = THREE.MathUtils.lerp(
        leftPupilRef.current.position.x,
        -0.38 + pupilOffsetX,
        delta * 14
      );
      leftPupilRef.current.position.y = THREE.MathUtils.lerp(
        leftPupilRef.current.position.y,
        0.18 + pupilOffsetY,
        delta * 14
      );

      rightPupilRef.current.position.x = THREE.MathUtils.lerp(
        rightPupilRef.current.position.x,
        0.38 + pupilOffsetX,
        delta * 14
      );
      rightPupilRef.current.position.y = THREE.MathUtils.lerp(
        rightPupilRef.current.position.y,
        0.18 + pupilOffsetY,
        delta * 14
      );
    }

    // 5. Dynamic Eyelid Scale & Closure
    let targetEyelidScaleY = 0.04; // Fully open
    if (isBlinking || isPassword) {
      targetEyelidScaleY = 1.05; // Closed eyes
    } else if (isError) {
      targetEyelidScaleY = 0.65; // Sad drooping eyelids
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

    // 6. Mouth Expression Transformation
    if (mouthRef.current) {
      if (isError) {
        mouthRef.current.rotation.z = Math.PI; // Invert to frown
        mouthRef.current.position.y = -0.18;
      } else if (isSuccess) {
        mouthRef.current.rotation.z = 0; // Smile curve
        mouthRef.current.scale.set(1.4, 1.4, 1.4);
        mouthRef.current.position.y = -0.13;
      } else {
        mouthRef.current.rotation.z = 0;
        mouthRef.current.scale.set(1.0, 1.0, 1.0);
        mouthRef.current.position.y = -0.16;
      }
    }

    // 7. Floating Hands & "I won't look!" Password Gesture
    if (leftHandRef.current && rightHandRef.current) {
      let targetLeftHand: [number, number, number] = [-0.98, -0.4, 0.35];
      let targetRightHand: [number, number, number] = [0.98, -0.4, 0.35];

      if (isPassword) {
        // Hands move up to cover eyes/face in cute shy gesture!
        targetLeftHand = [-0.3, 0.28, 0.88];
        targetRightHand = [0.3, 0.28, 0.88];
      } else if (isSuccess) {
        // Hands wave high celebrating
        targetLeftHand = [-1.15, 0.65 + Math.sin(time * 10) * 0.15, 0.45];
        targetRightHand = [1.15, 0.65 - Math.sin(time * 10) * 0.15, 0.45];
      } else if (isAuth) {
        // Hands join near chest during scanning
        targetLeftHand = [-0.4, -0.3, 0.6];
        targetRightHand = [0.4, -0.3, 0.6];
      }

      leftHandRef.current.position.x = THREE.MathUtils.lerp(leftHandRef.current.position.x, targetLeftHand[0], delta * 7);
      leftHandRef.current.position.y = THREE.MathUtils.lerp(leftHandRef.current.position.y, targetLeftHand[1], delta * 7);
      leftHandRef.current.position.z = THREE.MathUtils.lerp(leftHandRef.current.position.z, targetLeftHand[2], delta * 7);

      rightHandRef.current.position.x = THREE.MathUtils.lerp(rightHandRef.current.position.x, targetRightHand[0], delta * 7);
      rightHandRef.current.position.y = THREE.MathUtils.lerp(rightHandRef.current.position.y, targetRightHand[1], delta * 7);
      rightHandRef.current.position.z = THREE.MathUtils.lerp(rightHandRef.current.position.z, targetRightHand[2], delta * 7);
    }

    // 8. Chest Core Pulse Animation
    if (chestCoreRef.current) {
      const coreScale = 1 + Math.sin(time * (isAuth ? 12 : 3)) * 0.12;
      chestCoreRef.current.scale.set(coreScale, coreScale, coreScale);
    }
  });

  return (
    <group ref={groupRef} scale={[1.35, 1.35, 1.35]}>
      <group ref={bodyRef}>
        {/* SOFT WHITE CERAMIC ROBOT TORSO */}
        <mesh position={[0, -0.75, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.66, 0.52, 32, 32]} />
          <meshPhysicalMaterial
            color={whiteCeramic}
            roughness={0.12}
            metalness={0.2}
            clearcoat={1.0}
            clearcoatRoughness={0.06}
          />
        </mesh>

        {/* METALLIC DARK PURPLE CHEST PLATE */}
        <mesh position={[0, -0.65, 0.35]}>
          <cylinderGeometry args={[0.42, 0.48, 0.45, 32]} />
          <meshPhysicalMaterial
            color={darkIndigo}
            roughness={0.2}
            metalness={0.7}
            clearcoat={0.8}
          />
        </mesh>

        {/* GLOWING AI CHEST EMBLEM CORE */}
        <mesh ref={chestCoreRef} position={[0, -0.62, 0.62]}>
          <sphereGeometry args={[0.15, 32, 32]} />
          <meshBasicMaterial color={currentAccent.current} />
        </mesh>
      </group>

      {/* CHARACTER HEAD GROUP */}
      <group ref={headRef} position={[0, 0.46, 0]}>
        {/* Sleek Glossy White Head Shell */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.84, 32, 32]} />
          <meshPhysicalMaterial
            color={whiteCeramic}
            roughness={0.1}
            metalness={0.2}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
          />
        </mesh>

        {/* CURVED DARK HELMET GLASS VISOR */}
        <mesh position={[0, 0.12, 0.38]} scale={[1, 0.82, 0.65]}>
          <sphereGeometry args={[0.74, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshPhysicalMaterial
            color="#060a14"
            roughness={0.05}
            metalness={0.9}
            clearcoat={1.0}
            reflectivity={1.0}
          />
        </mesh>

        {/* --- EXPRESSIVE EYE PUPIL TRACKING SYSTEM --- */}

        {/* LEFT EYE SCLERA */}
        <mesh position={[-0.38, 0.18, 0.74]}>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.05} clearcoat={1.0} />
        </mesh>

        {/* RIGHT EYE SCLERA */}
        <mesh position={[0.38, 0.18, 0.74]}>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.05} clearcoat={1.0} />
        </mesh>

        {/* LEFT PUPIL & IRIS (TRACKS CURSOR IN REALTIME) */}
        <group ref={leftPupilRef} position={[-0.38, 0.18, 0.96]}>
          <mesh>
            <circleGeometry args={[0.15, 32]} />
            <meshBasicMaterial color={currentAccent.current} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.08, 32]} />
            <meshBasicMaterial color="#060913" />
          </mesh>
          <mesh position={[0.05, 0.05, 0.02]}>
            <circleGeometry args={[0.038, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* RIGHT PUPIL & IRIS (TRACKS CURSOR IN REALTIME) */}
        <group ref={rightPupilRef} position={[0.38, 0.18, 0.96]}>
          <mesh>
            <circleGeometry args={[0.15, 32]} />
            <meshBasicMaterial color={currentAccent.current} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.08, 32]} />
            <meshBasicMaterial color="#060913" />
          </mesh>
          <mesh position={[0.05, 0.05, 0.02]}>
            <circleGeometry args={[0.038, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* LEFT DYNAMIC EYELID */}
        <mesh ref={leftEyelidRef} position={[-0.38, 0.21, 0.98]} scale={[1, 0.04, 1]}>
          <planeGeometry args={[0.55, 0.34]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} />
        </mesh>

        {/* RIGHT DYNAMIC EYELID */}
        <mesh ref={rightEyelidRef} position={[0.38, 0.21, 0.98]} scale={[1, 0.04, 1]}>
          <planeGeometry args={[0.55, 0.34]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} />
        </mesh>

        {/* DYNAMIC MOUTH EXPRESSION TORUS */}
        <mesh ref={mouthRef} position={[0, -0.16, 0.84]}>
          <torusGeometry args={[0.11, 0.02, 16, 32, Math.PI]} />
          <meshBasicMaterial color={currentAccent.current} />
        </mesh>

        {/* GLOWING EAR PODS / ANTENNAE */}
        <mesh position={[-0.88, 0.25, 0]}>
          <capsuleGeometry args={[0.08, 0.24, 16, 16]} />
          <meshStandardMaterial color={currentAccent.current} />
        </mesh>
        <mesh position={[0.88, 0.25, 0]}>
          <capsuleGeometry args={[0.08, 0.24, 16, 16]} />
          <meshStandardMaterial color={currentAccent.current} />
        </mesh>
      </group>

      {/* FLOATING HANDS */}
      <group ref={leftHandRef} position={[-0.98, -0.4, 0.35]}>
        <mesh castShadow>
          <sphereGeometry args={[0.17, 32, 32]} />
          <meshPhysicalMaterial color={whiteCeramic} roughness={0.1} clearcoat={1.0} />
        </mesh>
        <mesh position={[0, 0.02, 0.15]}>
          <circleGeometry args={[0.06, 16]} />
          <meshBasicMaterial color={currentAccent.current} />
        </mesh>
      </group>

      <group ref={rightHandRef} position={[0.98, -0.4, 0.35]}>
        <mesh castShadow>
          <sphereGeometry args={[0.17, 32, 32]} />
          <meshPhysicalMaterial color={whiteCeramic} roughness={0.1} clearcoat={1.0} />
        </mesh>
        <mesh position={[0, 0.02, 0.15]}>
          <circleGeometry args={[0.06, 16]} />
          <meshBasicMaterial color={currentAccent.current} />
        </mesh>
      </group>
    </group>
  );
};
