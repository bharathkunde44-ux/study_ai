import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PersonalityMode } from '../../types';

interface FloatingOrbProps {
  persona: PersonalityMode;
  isStreaming?: boolean;
}

export const FloatingOrb: React.FC<FloatingOrbProps> = ({ persona, isStreaming = false }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const innerRef = useRef<THREE.Mesh>(null!);
  const wireframeRef = useRef<THREE.Mesh>(null!);

  // Target colors based on persona
  const targetColor1 = persona === 'Friendly' ? new THREE.Color('#38bdf8') : new THREE.Color('#a855f7');
  const targetColor2 = persona === 'Friendly' ? new THREE.Color('#818cf8') : new THREE.Color('#3b82f6');
  const currentColor = useRef(targetColor1.clone());

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const speed = isStreaming ? 2.5 : 1.0;

    // Floating translation on Y axis
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(t * 1.5) * 0.15;
      meshRef.current.rotation.x = Math.sin(t * 0.4) * 0.2;
      meshRef.current.rotation.y += delta * 0.4 * speed;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.6 * speed;
      innerRef.current.rotation.z = Math.cos(t * 0.8) * 0.3;
    }

    if (wireframeRef.current) {
      wireframeRef.current.rotation.y += delta * 0.2 * speed;
      wireframeRef.current.rotation.x = Math.cos(t * 0.5) * 0.2;
    }

    // Color interpolation
    currentColor.current.lerp(targetColor1, delta * 2);
    if (meshRef.current && (meshRef.current.material as THREE.MeshPhysicalMaterial)) {
      (meshRef.current.material as THREE.MeshPhysicalMaterial).color = currentColor.current;
    }
  });

  return (
    <group>
      {/* Outer Glass Sphere */}
      <mesh ref={meshRef} scale={1.35}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color={targetColor1}
          emissive={targetColor2}
          emissiveIntensity={isStreaming ? 0.8 : 0.4}
          roughness={0.1}
          metalness={0.2}
          transmission={0.85}
          thickness={1.2}
          transparent={true}
          opacity={0.9}
        />
      </mesh>

      {/* Inner Pulsing Core */}
      <mesh ref={innerRef} scale={0.75}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial
          color={targetColor2}
          emissive={targetColor1}
          emissiveIntensity={isStreaming ? 1.2 : 0.6}
          wireframe={false}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Floating Orbital Wireframe Ring */}
      <mesh ref={wireframeRef} scale={1.75}>
        <torusGeometry args={[1, 0.02, 16, 100]} />
        <meshStandardMaterial
          color={targetColor1}
          emissive={targetColor1}
          emissiveIntensity={0.5}
          wireframe={true}
          transparent={true}
          opacity={0.6}
        />
      </mesh>

      {/* Ambient and Point Lights inside the canvas */}
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color={targetColor1} />
      <pointLight position={[-5, -5, -5]} intensity={1.0} color={targetColor2} />
    </group>
  );
};
