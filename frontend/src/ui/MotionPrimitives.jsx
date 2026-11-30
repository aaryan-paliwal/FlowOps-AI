import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO, SPRING_MODAL } from './motionTokens';

/**
 * Interpolates numeric values cleanly via requestAnimationFrame while preserving
 * prefixes (e.g. $, ₹), comma formatting, decimal precision, and suffixes (ms, %, M, +).
 */
function parseNumericParts(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const str = String(raw);
    const decimals = str.includes('.') ? str.split('.')[1].length : 0;
    return { valid: true, prefix: '', num: raw, decimals, hasCommas: false, suffix: '' };
  }
  if (typeof raw !== 'string') {
    return { valid: false };
  }
  const trimmed = raw.trim();
  const match = trimmed.match(/^([^\d\-+]*)([-+]?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return { valid: false };
  }
  const [, prefix, numericStr, suffix] = match;
  const cleanNum = numericStr.replace(/,/g, '');
  const num = Number(cleanNum);
  if (!Number.isFinite(num)) {
    return { valid: false };
  }
  const decimals = cleanNum.includes('.') ? cleanNum.split('.')[1].length : 0;
  const hasCommas = numericStr.includes(',');
  return { valid: true, prefix, num, decimals, hasCommas, suffix };
}

function formatNumericValue(num, { prefix, decimals, hasCommas, suffix }) {
  const fixed = num.toFixed(decimals);
  let body = fixed;
  if (hasCommas) {
    const [intPart, fracPart] = fixed.split('.');
    const formattedInt = Number(intPart).toLocaleString('en-US');
    body = fracPart !== undefined ? `${formattedInt}.${fracPart}` : formattedInt;
  }
  return `${prefix}${body}${suffix}`;
}

export function AnimatedNumber({
  value,
  duration = 450,
  skeletonWidth = 'w-16',
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const parsed = parseNumericParts(value);
  const prevNumRef = useRef(parsed.valid ? 0 : 0);
  const [rendered, setRendered] = useState(() =>
    parsed.valid ? formatNumericValue(parsed.num, parsed) : value
  );

  useEffect(() => {
    const next = parseNumericParts(value);
    if (!next.valid) {
      const id = requestAnimationFrame(() => setRendered(value));
      return () => cancelAnimationFrame(id);
    }

    if (shouldReduceMotion || duration <= 0) {
      prevNumRef.current = next.num;
      const id = requestAnimationFrame(() => setRendered(formatNumericValue(next.num, next)));
      return () => cancelAnimationFrame(id);
    }

    const startVal = prevNumRef.current;
    const endVal = next.num;

    if (startVal === endVal) {
      const id = requestAnimationFrame(() => setRendered(formatNumericValue(endVal, next)));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * eased;
      setRendered(formatNumericValue(current, next));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevNumRef.current = endVal;
        setRendered(formatNumericValue(endVal, next));
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, shouldReduceMotion]);

  if (typeof value === 'string' && value.trim() === '...') {
    return (
      <span
        className={`inline-block h-[1em] ${skeletonWidth} rounded bg-red-950/35 border border-red-900/20 align-middle aurora-shimmer ${className}`}
        aria-label="Loading metric"
      />
    );
  }

  return (
    <span className={`tabular-nums ${className}`}>
      {parsed.valid ? rendered : value}
    </span>
  );
}

/**
 * Dual-layer pulsing status beacon aligned to Aurora Glass Lime / Crimson tokens.
 */
export function RadarBeacon({
  tone = 'lime',
  size = 'sm',
  active = true,
  className = '',
}) {
  const sizeClass = size === 'md' ? 'w-2.5 h-2.5' : 'w-2 h-2';
  const dotClass =
    tone === 'crimson'
      ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
      : tone === 'muted'
      ? 'bg-neutral-500'
      : 'bg-[#CBFF2E] shadow-[0_0_8px_#CBFF2E]';
  const pingClass =
    tone === 'crimson' ? 'bg-red-500/75' : 'bg-[#CBFF2E]/75';

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${sizeClass} ${className}`}>
      {active && tone !== 'muted' && (
        <span className={`absolute inset-0 rounded-full aurora-radar-ping ${pingClass}`} />
      )}
      <span className={`relative rounded-full ${sizeClass} ${dotClass}`} />
    </span>
  );
}

export function AuroraSkeleton({ className = 'h-4 w-full rounded' }) {
  return (
    <div
      className={`bg-red-950/20 border border-red-900/15 aurora-shimmer ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Scroll-or-mount fade-up reveal container with optional stagger index.
 */
export function RevealSection({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ModalShell({ children, onBackdropClick, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onBackdropClick}
      className={`fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={SPRING_MODAL}
        onClick={(e) => e.stopPropagation()}
        className="w-full flex justify-center"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
