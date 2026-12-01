import React, { useMemo } from 'react';

export const AmbientEnvironment: React.FC = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 2,
      duration: Math.random() * 8 + 5,
      delay: Math.random() * 4,
      opacity: Math.random() * 0.4 + 0.2,
      color: i % 2 === 0 ? 'rgba(56, 189, 248, 0.4)' : 'rgba(192, 132, 252, 0.4)',
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Soft Purple & Cyan Atmospheric Glow Bulbs */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-purple-600/12 rounded-full filter blur-[150px]" />
      <div className="absolute bottom-1/4 left-1/3 w-[550px] h-[550px] bg-cyan-600/12 rounded-full filter blur-[150px]" />

      {/* Floating Energy Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none select-none animate-pulse-slow"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 12px ${p.color}`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* Minimal Futuristic Floor Grid Accent */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-cyan-950/20 via-purple-950/10 to-transparent border-t border-cyan-500/10 opacity-60" />
    </div>
  );
};
