import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Icon from '../../ui/Icon';
import { useAuthStore } from '../../state/authStore';
import { useOrgStore } from '../../state/orgStore';
import { EASE_OUT_EXPO, SPRING_POP, SPRING_SWITCH, fadeUpVariant, makeStaggerContainer } from '../../ui/motionTokens';

const chipGridVariants = makeStaggerContainer(0.045, 0.22);

export default function OnboardingPage() {
    const navigate = useNavigate();
    const { user, setAuth, token } = useAuthStore();
    const syncPrimaryWorkspaceName = useOrgStore((state) => state.syncPrimaryWorkspaceName);
    const [orgName, setOrgName] = useState('');
    const [allowDomainJoin, setAllowDomainJoin] = useState(false);
    const [selectedUseCases, setSelectedUseCases] = useState([]);

    const useCases = [
        { id: 'costs', label: 'Track LLM costs' },
        { id: 'routing', label: 'Route between multiple LLMs' },
        { id: 'cache', label: 'Cache requests' },
        { id: 'fallbacks', label: 'Set up fallbacks / loadbalancing' },
        { id: 'guardrails', label: 'Enforce guardrails' },
        { id: 'prompts', label: 'Build prompt templates' }
    ];

    const toggleUseCase = (id) => {
        setSelectedUseCases(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!orgName.trim()) {
            return toast.error("Please enter your organization's name.");
        }
        if (selectedUseCases.length === 0) {
            return toast.error("Please select at least one way you look to use FlowOps HQ.");
        }

        const onboardingData = {
            orgName,
            allowDomainJoin,
            selectedUseCases,
            completedAt: new Date().toISOString()
        };
        localStorage.setItem(`flowops_onboarding_${user?.id || 'default'}`, JSON.stringify(onboardingData));

        const trimmedOrgName = orgName.trim();
        syncPrimaryWorkspaceName(trimmedOrgName);
        if (user) {
            const updatedUser = { ...user, company: trimmedOrgName };
            setAuth(token, updatedUser);
        }

        sessionStorage.removeItem('just_registered');

        toast.success("Welcome to FlowOps HQ! Let's get building.");
        navigate('/dashboard');
    };

    const slugPreview = orgName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const isReady = Boolean(orgName.trim()) && selectedUseCases.length > 0;

    return (
        <div
            className="min-h-screen bg-[#060507] text-white flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 selection:bg-[#CBFF2E] selection:text-black font-sans py-12 relative overflow-hidden"
            style={{
                backgroundImage:
                    'radial-gradient(circle at 50% 18%, rgba(153, 27, 27, 0.22) 0%, #060507 62%)'
            }}
        >
            {/* Ambient Aurora Glow */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-red-900/15 rounded-full blur-[120px] pointer-events-none select-none animate-orb-drift" />

            <div className="max-w-[620px] w-full flex flex-col items-center relative z-10">
                {/* FlowOps HQ Miniature Icon */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={SPRING_POP}
                    className="flex items-center justify-center mb-6 relative group cursor-pointer select-none"
                >
                    <div className="absolute -inset-2 bg-gradient-to-r from-red-600/20 via-[#CBFF2E]/15 to-red-600/20 rounded-xl blur-md opacity-60 group-hover:opacity-100 transition-opacity" />
                    <img
                        src="/Logo only.png?v=2"
                        alt="FlowOps Logo"
                        className="relative h-10 w-auto object-contain rounded-lg"
                    />
                </motion.div>

                <div className="text-center mb-8">
                    <motion.h2
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.08, ease: EASE_OUT_EXPO }}
                        className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2"
                    >
                        Get started on FlowOps HQ!
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.14, ease: EASE_OUT_EXPO }}
                        className="text-[14px] sm:text-[15px] text-neutral-450 font-medium"
                    >
                        Lets setup your organisation
                    </motion.p>
                </div>

                {/* Onboarding Form Card */}
                <form onSubmit={handleSubmit} className="w-full space-y-7">

                    {/* Organization Name Input + Live URL Preview */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: 0.18, ease: EASE_OUT_EXPO }}
                        className="space-y-2"
                    >
                        <input
                            type="text"
                            value={orgName}
                            onChange={e => setOrgName(e.target.value)}
                            placeholder="Type your awesome organisation's name here..."
                            className="block w-full rounded-lg border border-white/10 bg-[#111111]/80 px-4 py-3.5 text-white placeholder-neutral-500 focus:border-[#CBFF2E]/60 focus:bg-[#151515] focus:outline-none focus:ring-1 focus:ring-[#CBFF2E]/25 text-[14px] font-sans transition-all duration-200 shadow-inner"
                        />
                        <AnimatePresence>
                            {slugPreview && (
                                <motion.div
                                    initial={{ opacity: 0, x: 6 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -4 }}
                                    transition={{ duration: 0.16 }}
                                    className="flex items-center gap-2 text-[11.5px] font-mono text-neutral-400 px-1"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#CBFF2E]" />
                                    <span>Workspace URL: <span className="text-[#CBFF2E]">flowops.dev/ws/{slugPreview}</span></span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {/* Domain Joining Toggle Switch */}
                    <div className={`flex items-center justify-between p-4 bg-[#111111]/50 border rounded-xl transition-colors duration-200 ${
                        allowDomainJoin ? 'border-[#CBFF2E]/35' : 'border-white/5 hover:border-white/10'
                    }`}>
                        <div className="flex flex-col pr-4">
                            <span className="text-[13.5px] font-bold text-neutral-200 leading-normal">
                                Allow users with same domain to join your organisation.
                            </span>
                            <span className="text-[11.5px] text-neutral-550 mt-0.5 leading-normal">
                                Users with similar emails will be able to join your org automatically.
                            </span>
                        </div>

                        {/* Custom Spring Toggle Switch */}
                        <button
                            type="button"
                            onClick={() => setAllowDomainJoin(!allowDomainJoin)}
                            className={`w-11 h-6 shrink-0 flex items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                                allowDomainJoin ? 'bg-[#CBFF2E] justify-end' : 'bg-neutral-800 justify-start'
                            }`}
                        >
                            <motion.div
                                layout
                                transition={SPRING_SWITCH}
                                className={`w-5 h-5 rounded-full shadow-md ${
                                    allowDomainJoin ? 'bg-[#060507]' : 'bg-white'
                                }`}
                            />
                        </button>
                    </div>

                    {/* Use Case Multi-Select Chips */}
                    <div className="space-y-3">
                        <label className="block text-[13px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                            How are you looking to use FlowOps HQ?
                        </label>
                        <motion.div
                            variants={chipGridVariants}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                        >
                            {useCases.map((uc) => {
                                const isSelected = selectedUseCases.includes(uc.id);
                                return (
                                    <motion.button
                                        key={uc.id}
                                        variants={fadeUpVariant}
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        type="button"
                                        onClick={() => toggleUseCase(uc.id)}
                                        className={`flex items-center text-left gap-3.5 p-3.5 rounded-lg border transition-colors duration-200 cursor-pointer ${
                                            isSelected
                                                ? 'bg-red-950/35 border-[#CBFF2E]/50 shadow-[0_0_16px_rgba(203,255,46,0.08)]'
                                                : 'bg-[#111111]/40 border-white/5 hover:border-white/15 hover:bg-[#111111]/70'
                                        }`}
                                    >
                                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                                            isSelected
                                                ? 'border-[#CBFF2E] bg-[#CBFF2E] text-black'
                                                : 'border-neutral-700 bg-transparent'
                                        }`}>
                                            {isSelected && (
                                                <motion.span
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    transition={SPRING_POP}
                                                    className="inline-flex"
                                                >
                                                    <Icon name="check" className="w-2.5 h-2.5 stroke-[4]" />
                                                </motion.span>
                                            )}
                                        </div>
                                        <span className={`text-[12.5px] font-bold transition-colors ${
                                            isSelected ? 'text-white' : 'text-neutral-400'
                                        }`}>
                                            {uc.label}
                                        </span>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <motion.button
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.975 }}
                            type="submit"
                            className={`group w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3.5 text-[14px] font-bold transition-all duration-200 cursor-pointer ${
                                isReady
                                    ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_25px_rgba(239,68,68,0.4)]'
                                    : 'bg-red-900/70 hover:bg-red-600 text-white/90 shadow-lg'
                            }`}
                        >
                            <span>Let&apos;s get started</span>
                            <Icon name="arrow_forward" className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </motion.button>
                    </div>

                </form>
            </div>
        </div>
    );
}
