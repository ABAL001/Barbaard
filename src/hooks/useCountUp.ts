'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * Animated counter hook — telt op van 0 naar target met easing
 */
export function useCountUp(target: number, duration: number = 600): number {
  const [value, setValue] = useState(0);
  const prevTarget = useRef(target);

  useEffect(() => {
    // Skip animatie als target niet veranderd is (herrender)
    const from = prevTarget.current !== target ? prevTarget.current : 0;
    prevTarget.current = target;

    if (target === 0) {
      setValue(0);
      return;
    }

    const startTime = performance.now();
    let frame: number;

    function animate(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (target - from) * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
