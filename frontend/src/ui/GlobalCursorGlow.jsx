import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export default function GlobalCursorGlow() {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 28, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (coarse) {
      const id = requestAnimationFrame(() => setIsCoarsePointer(true));
      return () => cancelAnimationFrame(id);
    }

    const handleMouseMove = (e) => {
      mouseX.set(e.clientX - 300);
      mouseY.set(e.clientY - 300);
      setVisible((prev) => (prev ? prev : true));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  if (shouldReduceMotion || isCoarsePointer) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden mix-blend-screen">
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          opacity: visible ? 1 : 0,
          width: 600,
          height: 600,
          background:
            'radial-gradient(circle, rgba(239, 68, 68, 0.085) 0%, rgba(153, 27, 27, 0.045) 38%, rgba(203, 255, 46, 0.015) 55%, transparent 72%)',
        }}
        transition={{ opacity: { duration: 0.35 } }}
        className="rounded-full will-change-transform"
      />
    </div>
  );
}
