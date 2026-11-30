// Shared motion design system tokens and Framer Motion variants for FlowOps HQ.
// Strictly GPU-composited properties (transform, opacity) aligned with Aurora Glass physics.

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
export const EASE_SNAPPY = [0.22, 1, 0.36, 1];
export const EASE_SHAKE = [0.36, 0.07, 0.19, 0.97];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 450,
  damping: 32,
};

export const SPRING_POP = {
  type: 'spring',
  stiffness: 520,
  damping: 24,
};

export const SPRING_MODAL = {
  type: 'spring',
  stiffness: 380,
  damping: 28,
};

export const SPRING_SWITCH = {
  type: 'spring',
  stiffness: 540,
  damping: 30,
};

export const fadeUpVariant = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EASE_OUT_EXPO },
  },
};

export const makeStaggerContainer = (staggerChildren = 0.045, delayChildren = 0) => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const modalBackdropVariant = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.14, ease: 'easeIn' } },
};

export const modalDialogVariant = {
  initial: { opacity: 0, scale: 0.94, y: 14 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRING_MODAL,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.14, ease: 'easeIn' },
  },
};

export const popoverVariant = {
  initial: { opacity: 0, scale: 0.96, y: -6 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.16, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: -4,
    transition: { duration: 0.12, ease: 'easeIn' },
  },
};

export const tabPanelVariant = {
  initial: { opacity: 0, x: 8 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.18, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    x: -6,
    transition: { duration: 0.12, ease: 'easeIn' },
  },
};

export const shakeXAnimation = {
  x: [0, -5, 5, -4, 4, -2, 0],
  transition: { duration: 0.34, ease: EASE_SHAKE },
};
