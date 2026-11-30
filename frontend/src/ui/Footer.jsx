import { motion } from 'framer-motion';
import { RadarBeacon } from './MotionPrimitives';
import { EASE_SNAPPY } from './motionTokens';

export function Footer() {
    return (
        <motion.footer
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: EASE_SNAPPY }}
            className="border-t border-white/5 bg-[#060507] mt-12 py-8"
        >
            <div className="max-w-[1400px] mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <motion.img
                        whileHover={{ scale: 1.06 }}
                        transition={{ duration: 0.16 }}
                        src="/Logo only.png?v=2"
                        alt="FlowOps HQ"
                        className="h-[24px] w-auto object-contain"
                    />
                    <span className="text-[12px] font-bold text-neutral-400 font-sans">© 2026 FlowOps HQ Technologies Inc. All rights reserved.</span>
                </div>
                <div className="flex items-center gap-6 text-[12px] font-bold text-neutral-400 font-sans">
                    {['Documentation', 'API Reference'].map((label) => (
                        <a key={label} href="#" className="relative hover:text-white transition-colors group py-0.5">
                            {label}
                            <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
                        </a>
                    ))}
                    <a href="#" className="relative hover:text-white transition-colors flex items-center gap-2 group py-0.5">
                        <RadarBeacon tone="lime" size="sm" />
                        <span>System Status</span>
                        <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
                    </a>
                    <a href="#" className="relative hover:text-white transition-colors group py-0.5">
                        Support
                        <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
                    </a>
                </div>
            </div>
        </motion.footer>
    );
}
