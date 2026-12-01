import React from 'react';
import { Robot } from './Robot';
import type { RobotPersonality, RobotState } from '../../types/auth';
import type { CursorPosition } from '../../hooks/useCursorTracking';

interface RobotGroupProps {
  cursor: CursorPosition;
  robotState: RobotState;
  isMobile?: boolean;
}

const ROBOT_PERSONALITIES: RobotPersonality[] = [
  {
    id: 'sparky',
    name: 'Sparky',
    role: 'Energetic Companion',
    primaryColor: '#0f172a',
    eyeColor: '#38bdf8',
    glowColor: '#38bdf8',
    scale: 0.95,
    position: [-1.8, -0.1, 0.4],
    headShape: 'rounded',
    hasAntenna: true,
  },
  {
    id: 'titan',
    name: 'Titan',
    role: 'Calm Leader',
    primaryColor: '#1e1b4b',
    eyeColor: '#818cf8',
    glowColor: '#6366f1',
    scale: 1.15,
    position: [-0.6, 0.2, -0.2],
    headShape: 'oval',
    hasAntenna: false,
    hasEars: true,
  },
  {
    id: 'pip',
    name: 'Pip',
    role: 'Playful Assistant',
    primaryColor: '#2e1065',
    eyeColor: '#c084fc',
    glowColor: '#a855f7',
    scale: 0.85,
    position: [0.65, -0.2, 0.3],
    headShape: 'box',
    hasAntenna: true,
  },
  {
    id: 'echo',
    name: 'Echo',
    role: 'Shy Companion',
    primaryColor: '#022c22',
    eyeColor: '#34d399',
    glowColor: '#10b981',
    scale: 0.75,
    position: [1.7, -0.4, 0.1],
    headShape: 'rounded',
    hasEars: true,
  },
];

export const RobotGroup: React.FC<RobotGroupProps> = ({ cursor, robotState, isMobile = false }) => {
  // On mobile, render 2 primary robots for higher performance
  const robotsToRender = isMobile ? ROBOT_PERSONALITIES.slice(0, 2) : ROBOT_PERSONALITIES;

  return (
    <group position={isMobile ? [0, 0.2, -1] : [-0.3, 0, 0]}>
      {robotsToRender.map((personality) => (
        <Robot
          key={personality.id}
          personality={personality}
          cursor={cursor}
          robotState={robotState}
        />
      ))}
    </group>
  );
};
