import { motion } from 'framer-motion';
import { Card } from './Card';
import { AnimatedNumber } from './MotionPrimitives';
import { EASE_OUT_EXPO, SPRING_POP } from './motionTokens';

export function MetricCard({ title, value, icon: Icon, trend, change }) {
  const isPositive = trend === 'up';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      className="group"
    >
      <Card className="relative overflow-hidden flex flex-col gap-4 border border-[rgba(153,27,27,0.25)] hover:border-red-500/40">
        {/* Soft Aurora radial hover veil (GPU opacity only) */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{
            background:
              'radial-gradient(circle at 85% 15%, rgba(203, 255, 46, 0.06), rgba(153, 27, 27, 0.12) 45%, transparent 75%)',
          }}
        />

        <div className="relative flex items-center justify-between text-neutral-400">
          <span className="text-xs font-mono uppercase tracking-wider font-semibold text-neutral-400">
            {title}
          </span>
          {Icon && (
            <motion.span
              whileHover={{ scale: 1.15, rotate: 6 }}
              transition={SPRING_POP}
              className="inline-flex transition-transform duration-200 group-hover:scale-110"
            >
              <Icon className="w-4 h-4 text-[#CBFF2E] drop-shadow-[0_0_6px_rgba(203,255,46,0.45)]" />
            </motion.span>
          )}
        </div>

        <div className="relative flex items-end justify-between gap-2">
          <span className="text-3xl font-bold tracking-tight text-white font-sans">
            <AnimatedNumber value={value} duration={480} />
          </span>

          {change && (
            <motion.span
              key={`${change}-${trend}`}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_POP}
              className={`relative text-xs font-bold px-2 py-0.5 rounded border tabular-nums ${
                isPositive
                  ? 'text-[#CBFF2E] bg-[#CBFF2E]/10 border-[#CBFF2E]/30 shadow-[0_0_8px_rgba(203,255,46,0.2)]'
                  : 'text-red-400 bg-red-950/40 border-red-500/30 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
              }`}
            >
              {!isPositive && (
                <span className="pointer-events-none absolute -inset-px rounded border border-red-500/60 animate-pulse" />
              )}
              {change}
            </motion.span>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
