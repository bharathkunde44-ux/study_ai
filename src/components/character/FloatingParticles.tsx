import React, { useMemo } from 'react';

export const FloatingParticles: React.FC = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 35 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 8 + 6,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.5 + 0.2,
      symbol: i % 7 === 0 ? '∑' : i % 5 === 0 ? 'π' : i % 3 === 0 ? '∫' : null,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Soft Background Radial Light Gradient */}
      <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] bg-indigo-600/15 rounded-full filter blur-[140px]" />
      <div className="absolute bottom-1/4 right-1/3 w-[500px] h-[500px] bg-cyan-600/15 rounded-full filter blur-[140px]" />

      {/* Floating Particles & Math Symbols */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full text-indigo-300/40 font-mono select-none animate-pulse-slow"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.symbol ? 'auto' : `${p.size}px`,
            height: p.symbol ? 'auto' : `${p.size}px`,
            backgroundColor: p.symbol ? 'transparent' : 'rgba(56, 189, 248, 0.4)',
            boxShadow: p.symbol ? 'none' : '0 0 10px rgba(56, 189, 248, 0.6)',
            fontSize: p.symbol ? `${p.size * 3 + 8}px` : '0px',
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.symbol}
        </div>
      ))}
    </div>
  );
};
