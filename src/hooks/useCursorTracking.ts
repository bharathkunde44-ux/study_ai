import { useState, useEffect } from 'react';

export interface CursorPosition {
  x: number; // Normalized -1 (left) to 1 (right)
  y: number; // Normalized -1 (top) to 1 (bottom)
  rawX: number;
  rawY: number;
}

export const useCursorTracking = () => {
  const [cursor, setCursor] = useState<CursorPosition>({
    x: 0,
    y: 0,
    rawX: window.innerWidth / 2,
    rawY: window.innerHeight / 2,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to range [-1, 1] (X: -1 left to +1 right, Y: -1 top to +1 bottom)
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;

      setCursor({
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
        rawX: e.clientX,
        rawY: e.clientY,
      });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const nx = (touch.clientX / window.innerWidth) * 2 - 1;
        const ny = (touch.clientY / window.innerHeight) * 2 - 1;

        setCursor({
          x: Math.max(-1, Math.min(1, nx)),
          y: Math.max(-1, Math.min(1, ny)),
          rawX: touch.clientX,
          rawY: touch.clientY,
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  return cursor;
};
