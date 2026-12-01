import { useRef, useEffect, useCallback } from 'react';

interface ParallaxValues {
  x: number;
  y: number;
}

/**
 * Lightweight hook for smooth mouse-based parallax.
 * Returns normalized, damped mouse position for subtle 3D camera movement.
 * Respects prefers-reduced-motion.
 */
export const useMouseParallax = (dampingFactor = 0.03): ParallaxValues => {
  const values = useRef<ParallaxValues>({ x: 0, y: 0 });
  const target = useRef<ParallaxValues>({ x: 0, y: 0 });
  const rafId = useRef<number>(0);
  const reducedMotion = useRef(false);

  const animate = useCallback(() => {
    if (reducedMotion.current) {
      values.current.x = 0;
      values.current.y = 0;
      return;
    }

    values.current.x += (target.current.x - values.current.x) * dampingFactor;
    values.current.y += (target.current.y - values.current.y) * dampingFactor;

    rafId.current = requestAnimationFrame(animate);
  }, [dampingFactor]);

  useEffect(() => {
    // Check reduced motion preference
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = mq.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
    };
    mq.addEventListener('change', handleMotionChange);

    const handleMouseMove = (e: MouseEvent) => {
      if (reducedMotion.current) return;
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      mq.removeEventListener('change', handleMotionChange);
      cancelAnimationFrame(rafId.current);
    };
  }, [animate]);

  return values.current;
};
