import React, { Suspense, useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import type { PersonalityMode } from '../../types';

/* ============================================================
   PALETTES — Frosted Glass Bokeh & Refraction
   ============================================================ */

const PALETTES = {
  light: {
    Friendly: {
      spherePrimary: '#0071e3',   // Sapphire / Apple Blue
      sphereSecondary: '#30b0c7', // Cyan / Teal
      sphereAccent: '#5856d6',    // Indigo
      bokeh: '#38bdf8',
      ambientLight: '#ffffff',
    },
    Academic: {
      spherePrimary: '#5856d6',   // Deep Indigo
      sphereSecondary: '#0071e3', // Apple Blue
      sphereAccent: '#af52de',    // Soft Violet
      bokeh: '#818cf8',
      ambientLight: '#ffffff',
    },
  },
  dark: {
    Friendly: {
      spherePrimary: '#0a84ff',   // Electric Frost Blue
      sphereSecondary: '#66d4cf', // Mint
      sphereAccent: '#5e5ce6',    // Deep Indigo
      bokeh: '#0ea5e9',
      ambientLight: '#1c1c1e',
    },
    Academic: {
      spherePrimary: '#5e5ce6',   // Electric Indigo
      sphereSecondary: '#0a84ff', // Ice Blue
      sphereAccent: '#bf5af2',    // Purple
      bokeh: '#7c3aed',
      ambientLight: '#1c1c1e',
    },
  },
} as const;

/* ============================================================
   INDIVIDUAL FROSTED GLASS SPHERE (Physical Transmission & Refraction)
   ============================================================ */

interface FrostedOrbProps {
  position: [number, number, number];
  size: number;
  color: THREE.Color;
  emissiveColor: THREE.Color;
  speed: number;
  floatIntensity: number;
  isStreaming: boolean;
  isDark: boolean;
}

const FrostedOrb: React.FC<FrostedOrbProps> = ({
  position,
  size,
  color,
  emissiveColor,
  speed,
  floatIntensity,
  isStreaming,
  isDark,
}) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const activeSpeed = isStreaming ? speed * 1.8 : speed;

    meshRef.current.rotation.x = Math.sin(t * 0.2 * activeSpeed) * 0.2;
    meshRef.current.rotation.y += 0.003 * activeSpeed;

    const breathe = 1 + Math.sin(t * 0.8 * activeSpeed + position[0]) * 0.04;
    meshRef.current.scale.setScalar(size * breathe);

    if (glowRef.current) {
      const glowScale = 1.25 + Math.sin(t * 1.2 * activeSpeed + position[1]) * 0.05;
      glowRef.current.scale.setScalar(size * glowScale);
    }
  });

  return (
    <Float
      speed={speed * 1.2}
      rotationIntensity={0.2}
      floatIntensity={floatIntensity}
    >
      <group position={position}>
        {/* Outer soft glow aura */}
        <mesh ref={glowRef}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial
            color={emissiveColor}
            transparent
            opacity={isDark ? 0.08 : 0.05}
            depthWrite={false}
          />
        </mesh>

        {/* Core Frosted Glass Sphere */}
        <mesh ref={meshRef}>
          <sphereGeometry args={[1, 36, 36]} />
          <meshPhysicalMaterial
            color={color}
            emissive={emissiveColor}
            emissiveIntensity={isDark ? (isStreaming ? 0.4 : 0.2) : (isStreaming ? 0.18 : 0.08)}
            roughness={0.2}
            metalness={0.1}
            transmission={isDark ? 0.75 : 0.9}
            thickness={1.5}
            ior={1.45}
            transparent
            opacity={isDark ? 0.65 : 0.45}
            depthWrite={false}
          />
        </mesh>
      </group>
    </Float>
  );
};

/* ============================================================
   BOKEH DUST PARTICLES & SOFT LIGHT MOTES
   ============================================================ */

interface BokehFieldProps {
  isDark: boolean;
  color: string;
  isStreaming: boolean;
}

const BokehField: React.FC<BokehFieldProps> = ({ isDark, color, isStreaming }) => {
  const pointsRef = useRef<THREE.Points>(null!);
  const count = 40;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    return pos;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      const spd = isStreaming ? 0.02 : 0.008;
      pointsRef.current.rotation.y += delta * spd;
      pointsRef.current.rotation.x += delta * (spd * 0.4);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color={color}
        transparent
        opacity={isDark ? 0.35 : 0.25}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

/* ============================================================
   CAMERA CONTROLLER WITH SMOOTH PARALLAX
   ============================================================ */

const CameraController: React.FC = () => {
  const { camera } = useThree();
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      target.current.x = ((e.clientX / window.innerWidth) * 2 - 1) * 0.35;
      target.current.y = -((e.clientY / window.innerHeight) * 2 - 1) * 0.25;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    camera.position.x += (target.current.x - camera.position.x) * 0.02;
    camera.position.y += (target.current.y + 0.2 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, -2);
  });

  return null;
};

/* ============================================================
   SCENE COMPOSITION
   ============================================================ */

interface SceneProps {
  persona: PersonalityMode;
  isStreaming: boolean;
  isMobile: boolean;
  isDark: boolean;
}

const Scene: React.FC<SceneProps> = ({ persona, isStreaming, isMobile, isDark }) => {
  const mode = isDark ? 'dark' : 'light';
  const palette = PALETTES[mode][persona];

  const primaryCol = useMemo(() => new THREE.Color(palette.spherePrimary), [palette.spherePrimary]);
  const secondaryCol = useMemo(() => new THREE.Color(palette.sphereSecondary), [palette.sphereSecondary]);
  const accentCol = useMemo(() => new THREE.Color(palette.sphereAccent), [palette.sphereAccent]);

  // Curated layout of floating frosted glass orbs with depth
  const orbConfigs = useMemo(() => {
    const configs: Array<{
      position: [number, number, number];
      size: number;
      color: THREE.Color;
      emissiveColor: THREE.Color;
      speed: number;
      floatIntensity: number;
    }> = [
      // Large backdrop orbs
      { position: [3.8, 1.6, -3.5], size: 1.4, color: primaryCol, emissiveColor: secondaryCol, speed: 0.6, floatIntensity: 0.5 },
      { position: [-4.2, -1.8, -4.0], size: 1.6, color: secondaryCol, emissiveColor: accentCol, speed: 0.5, floatIntensity: 0.6 },
      { position: [-3.2, 2.2, -2.5], size: 1.1, color: accentCol, emissiveColor: primaryCol, speed: 0.7, floatIntensity: 0.4 },

      // Mid-depth focal orbs
      { position: [2.5, -2.0, -1.8], size: 0.9, color: primaryCol, emissiveColor: secondaryCol, speed: 0.8, floatIntensity: 0.7 },
      { position: [4.5, -0.6, -2.2], size: 0.75, color: secondaryCol, emissiveColor: primaryCol, speed: 0.9, floatIntensity: 0.5 },
      { position: [-1.8, 2.8, -3.0], size: 0.85, color: secondaryCol, emissiveColor: accentCol, speed: 0.6, floatIntensity: 0.6 },

      // Small floating accent motes
      { position: [0.8, 2.0, -1.2], size: 0.45, color: accentCol, emissiveColor: primaryCol, speed: 1.1, floatIntensity: 0.8 },
      { position: [-0.6, -2.4, -1.5], size: 0.5, color: primaryCol, emissiveColor: secondaryCol, speed: 1.0, floatIntensity: 0.7 },
      { position: [1.8, 0.2, -2.8], size: 0.6, color: secondaryCol, emissiveColor: accentCol, speed: 0.8, floatIntensity: 0.5 },
    ];

    return configs;
  }, [primaryCol, secondaryCol, accentCol]);

  const visibleOrbs = isMobile ? orbConfigs.slice(0, 4) : orbConfigs;

  return (
    <>
      <CameraController />

      {/* Cinematic Lighting */}
      <ambientLight intensity={isDark ? 0.4 : 0.8} color={palette.ambientLight} />
      <directionalLight position={[5, 8, 6]} intensity={isDark ? 0.7 : 0.9} color={palette.spherePrimary} />
      <pointLight position={[-6, -4, 3]} intensity={isDark ? 0.5 : 0.6} color={palette.sphereSecondary} distance={20} />
      <pointLight position={[2, 5, 2]} intensity={isDark ? 0.4 : 0.5} color={palette.sphereAccent} distance={16} />

      {/* Floating Frosted Glass Spheres */}
      {visibleOrbs.map((orb, i) => (
        <FrostedOrb
          key={`orb-${i}`}
          {...orb}
          isStreaming={isStreaming}
          isDark={isDark}
        />
      ))}

      {/* Ambient Bokeh Particles */}
      <BokehField isDark={isDark} color={palette.bokeh} isStreaming={isStreaming} />
    </>
  );
};

/* ============================================================
   CANVAS WRAPPER — EXPORTED
   ============================================================ */

interface KnowledgeEnvironmentProps {
  persona: PersonalityMode;
  isStreaming: boolean;
  isDark?: boolean;
}

export const KnowledgeEnvironment: React.FC<KnowledgeEnvironmentProps> = ({
  persona,
  isStreaming,
  isDark = false,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) setIsSupported(false);
    } catch {
      setIsSupported(false);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setIsSupported(false);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isSupported) return null;

  return (
    <div className="layer-3d-background" aria-hidden="true">
      <Suspense fallback={null}>
        <Canvas
          camera={{ position: [0, 0.2, 5.5], fov: 48 }}
          dpr={isMobile ? 1 : [1, 1.5]}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <Scene persona={persona} isStreaming={isStreaming} isMobile={isMobile} isDark={isDark} />
        </Canvas>
      </Suspense>
    </div>
  );
};
