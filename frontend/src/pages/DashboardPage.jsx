import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '../ui/Icon';
import { GeneratedKeyView } from '../ui/GeneratedKeyView';
import { RadarBeacon } from '../ui/MotionPrimitives';
import { EASE_OUT_EXPO, SPRING_MODAL, SPRING_POP, modalBackdropVariant, modalDialogVariant, popoverVariant } from '../ui/motionTokens';
import { useAuthStore } from '../state/authStore';
import { useOrgStore } from '../state/orgStore';
import { apiKeysService, apisService } from '../services/api';

const GithubIcon = (props) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
);

export default function DashboardPage() {
    const { user } = useAuthStore();
    const { activeOrgId, organisations } = useOrgStore();
    const activeOrg = organisations.find(o => o.id === activeOrgId) || organisations[0];
    const queryClient = useQueryClient();

    const [showKey, setShowKey] = useState(false);
    const [copiedTarget, setCopiedTarget] = useState(null);
    const [showDisposableTip, setShowDisposableTip] = useState(false);

    const { data: keysResponse } = useQuery({
        queryKey: ['apiKeys'],
        queryFn: () => apiKeysService.listKeys()
    });
    const keysList = keysResponse?.data?.keys || [];
    const activeKey = keysList.find(k => !k.revoked);
    const activeKeyPrefix = activeKey ? activeKey.keyPrefix : '';
    const displayedKey = activeKeyPrefix
        ? (showKey ? activeKeyPrefix : `${activeKeyPrefix.substring(0, 16)}************************`)
        : 'No active API key generated yet';

    const { data: apisResponse } = useQuery({
        queryKey: ['apis'],
        queryFn: () => apisService.listApis()
    });
    const apisList = apisResponse?.data?.apis || [];

    const [selectedProvider, setSelectedProvider] = useState('Select new AI provider to integrate');
    const [integrationLang, setIntegrationLang] = useState('NodeJS');
    const [selectedModel, setSelectedModel] = useState('flowops-smart');
    const [sessionTestKey, setSessionTestKey] = useState(() => sessionStorage.getItem('flowops_last_test_key') || '');
    const [isTestingStep2, setIsTestingStep2] = useState(false);
    const [step2TestResult, setStep2TestResult] = useState(null);

    useEffect(() => {
        const syncKey = () => {
            const latest = sessionStorage.getItem('flowops_last_test_key');
            if (latest) setSessionTestKey(latest);
        };
        window.addEventListener('flowops:test-key-updated', syncKey);
        return () => window.removeEventListener('flowops:test-key-updated', syncKey);
    }, []);

    const [isIntegrateOpen, setIsIntegrateOpen] = useState(false);
    const [integratingProvider, setIntegratingProvider] = useState('');
    const [quickCreatedKey, setQuickCreatedKey] = useState(null);

    const [providerBaseUrls] = useState({
        'OpenAI': 'https://api.openai.com',
        'Anthropic': 'https://api.anthropic.com',
        'Azure OpenAI': 'https://azure.openai.com',
        'Google Gemini': 'https://generativelanguage.googleapis.com'
    });

    const createApiMutation = useMutation({
        mutationFn: (payload) => apisService.createApi(payload),
        onSuccess: (apiRes) => {
            const api = apiRes.data.api;
            createKeyMutation.mutate({
                apiId: api.id,
                name: `${integratingProvider} Quickstart Key`
            });
        },
        onError: (err) => {
            toast.error(err.message || 'Failed to register gateway route.');
            setIsIntegrateOpen(false);
        }
    });

    const createKeyMutation = useMutation({
        mutationFn: (payload) => apiKeysService.createKey(payload),
        onSuccess: (keyRes) => {
            if (keyRes?.data?.rawKey) {
                sessionStorage.setItem('flowops_last_test_key', keyRes.data.rawKey);
                window.dispatchEvent(new Event('flowops:test-key-updated'));
            }
            setQuickCreatedKey(keyRes.data);
            queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
            queryClient.invalidateQueries({ queryKey: ['apis'] });
            toast.success(`${integratingProvider} integration registered successfully!`);
        },
        onError: (err) => {
            toast.error(err.message || 'Failed to generate quickstart access token.');
            setIsIntegrateOpen(false);
        }
    });

    const handleQuickIntegrate = (provider) => {
        setIntegratingProvider(provider);
        setQuickCreatedKey(null);
        setIsIntegrateOpen(true);
    };

    const confirmQuickIntegrate = () => {
        const slug = integratingProvider.toLowerCase().replace(/\s+/g, '-');
        const exists = apisList.find(a => a.slug === slug);
        if (exists) {
            createKeyMutation.mutate({
                apiId: exists.id,
                name: `${integratingProvider} Quickstart Key`
            });
        } else {
            createApiMutation.mutate({
                name: `${integratingProvider} Gateway`,
                slug,
                baseUrl: providerBaseUrls[integratingProvider] || 'https://api.openai.com'
            });
        }
    };

    const copyToClipboard = (text, label, targetId) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard!`);
        setCopiedTarget(targetId);
        setTimeout(() => setCopiedTarget(null), 1800);
    };

    const gatewayBaseUrl = import.meta.env.VITE_GATEWAY_BASE_URL || 'http://localhost:5000/v1';
    const snippetKeyDisplay = sessionTestKey || displayedKey;

    const handleRunStep2Test = async () => {
        const keyToUse = (sessionTestKey || sessionStorage.getItem('flowops_last_test_key') || '').trim();
        if (!keyToUse) {
            toast.error('Generate a virtual key in Step 1 (or paste one below) to run a live test.');
            return;
        }

        setIsTestingStep2(true);
        const start = performance.now();
        try {
            const res = await fetch(`${gatewayBaseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${keyToUse}`,
                },
                body: JSON.stringify({
                    model: selectedModel,
                    messages: [{ role: 'user', content: 'Say hello and name which AI model answered in one short sentence.' }],
                    max_tokens: 500,
                }),
            });
            const elapsedMs = Math.round(performance.now() - start);
            const rawText = await res.text();
            let data;
            try {
                data = JSON.parse(rawText);
            } catch {
                data = { rawText };
            }

            setStep2TestResult({
                ok: res.ok,
                status: res.status,
                elapsedMs,
                provider: res.headers.get('x-flowops-provider'),
                modelSelected: res.headers.get('x-flowops-model-selected'),
                classifierTier: res.headers.get('x-flowops-classifier-tier'),
                routerReason: res.headers.get('x-flowops-router-reason'),
                content: data?.choices?.[0]?.message?.content || data?.error?.message || rawText,
            });
            if (res.ok) {
                toast.success(`Live test succeeded via ${res.headers.get('x-flowops-provider') || selectedModel}`);
            } else {
                toast.error(`Gateway returned HTTP ${res.status}`);
            }
        } catch (err) {
            setStep2TestResult({
                ok: false,
                status: 0,
                elapsedMs: Math.round(performance.now() - start),
                content: err.message,
            });
            toast.error(`Network error: ${err.message}`);
        } finally {
            setIsTestingStep2(false);
        }
    };

    const codeSnippets = {
        NodeJS: `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: "${snippetKeyDisplay}",
  baseURL: "${gatewayBaseUrl}",
});

// Route traffic through FlowOps HQ Gateway
const response = await client.chat.completions.create({
  model: "${selectedModel}",
  messages: [{
    role: "user",
    content: "Hello FlowOps HQ!"
  }],
  max_tokens: 500,
});`,
        Python: `from openai import OpenAI

client = OpenAI(
    api_key="${snippetKeyDisplay}",
    base_url="${gatewayBaseUrl}",
)

# Route traffic through FlowOps HQ Gateway
response = client.chat.completions.create(
    model="${selectedModel}",
    messages=[{
        "role": "user",
        "content": "Hello FlowOps HQ!"
    }],
    max_tokens=500,
)`,
        Curl: `curl -X POST ${gatewayBaseUrl}/chat/completions \\
  -H "Authorization: Bearer ${snippetKeyDisplay}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${selectedModel}",
    "messages": [{"role": "user", "content": "Hello FlowOps HQ!"}],
    "max_tokens": 500
  }'`
    };

    const step1Done = Boolean(activeKeyPrefix && apisList.length);
    const step2Done = Boolean(step2TestResult?.ok);
    const railScale = step2Done ? 1 : step1Done ? 0.65 : 0.15;

    return (
        <div className="space-y-12">

            {/* Premium Welcome Header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                className="relative bg-gradient-to-br from-[#160a0e] via-[#060507] to-[#0a0608] border border-red-950/60 rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row justify-between items-start md:items-center shadow-2xl overflow-hidden gap-6"
            >
                <div className="relative z-10 flex-grow pr-0 md:pr-8">
                    <div className="mb-4 font-sans">
                        <div className="flex items-center gap-3 mb-1">
                            <Icon name="rocket_launch" className="w-7 h-7 text-[#CBFF2E]" />
                            <h1 className="text-3xl font-bold tracking-tight text-white">
                                Getting Started
                            </h1>
                        </div>
                        <p className="text-[15px] text-neutral-400 max-w-lg leading-relaxed mt-2">
                            Hi {user?.name || 'Developer'}, welcome to <span className="text-white font-bold">{activeOrg?.name}</span>! Take your Gen AI apps to production <span className="text-white italic font-semibold">confidently</span> in just a few steps.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-4 mb-8">
                        <div className="bg-black/45 border border-white/5 px-4 py-2.5 rounded-xl shadow-inner backdrop-blur-sm">
                            <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold block mb-1">Use Case</span>
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={`${activeOrg?.id}-${activeOrg?.useCase}`}
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.16 }}
                                    className="text-[13px] text-white font-semibold block"
                                >
                                    {activeOrg?.useCase}
                                </motion.span>
                            </AnimatePresence>
                        </div>
                        <div className="bg-black/45 border border-white/5 px-4 py-2.5 rounded-xl shadow-inner backdrop-blur-sm">
                            <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold block mb-1">Environment</span>
                            <div className="flex items-center gap-2">
                                <RadarBeacon
                                    tone={activeOrg?.environment === 'Production' ? 'lime' : 'crimson'}
                                    size="sm"
                                />
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={`${activeOrg?.id}-${activeOrg?.environment}`}
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        transition={{ duration: 0.16 }}
                                        className="text-[13px] text-white font-semibold"
                                    >
                                        {activeOrg?.environment}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-5 text-[12.5px] font-bold text-neutral-400">
                        <a className="relative group flex items-center gap-2 hover:text-white transition-colors py-0.5" href="/docs/introduction" target="_blank" rel="noreferrer">
                            <Icon name="book" className="w-4 h-4 group-hover:text-[#CBFF2E] transition-colors" />
                            <span>Developer Docs</span>
                            <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-px bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150" />
                        </a>
                        <a className="relative group flex items-center gap-2 hover:text-white transition-colors py-0.5" href="https://github.com/aaryan-paliwal/FlowOps-HQ" target="_blank" rel="noreferrer">
                            <GithubIcon className="w-4 h-4 group-hover:text-[#CBFF2E] transition-colors" />
                            <span>View GitHub</span>
                            <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-px bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150" />
                        </a>
                    </div>
                </div>

                {/* Video Preview with Polish */}
                <div className="relative z-10 shrink-0 self-center md:self-auto">
                    <motion.div
                        whileTap={{ scale: 0.98 }}
                        className="w-64 h-36 sm:w-72 sm:h-40 rounded-xl overflow-hidden border border-white/10 group cursor-pointer relative shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                    >
                        <img
                            alt="Demo Thumbnail"
                            className="w-full h-full object-cover grayscale opacity-40 group-hover:opacity-60 transition-all duration-500 scale-105 group-hover:scale-100"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAz-X3Qg9aXtictOTGjdDmLAl_GNI5lLUciGzsIdfPwIxjbg51GG4lDYbXRTCzZkBzlsDcZt9yRDKHRX0QCCAtGjILyCx_MxB_ihjKiA5BmPjuJgxe5tlqnLLbQmA4yKLVY9WWcUQuulxW-X-w0JUxRXiK6cHj5ar_rk1oUmFHlZ-iJI5UYRJK1vc6SGwPXYgf7dGR_5bgXjh6aAJL2tTfSIUnwL2_rtik61DXpK565nKsfQFLYaQeCNVx3jjp1dLi_aap1U1wiFCY"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px] group-hover:bg-black/20 transition-all duration-300">
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-0 rounded-full bg-[#CBFF2E]/25 scale-90 opacity-0 group-hover:scale-125 group-hover:opacity-100 transition-all duration-300" />
                                <div className="relative w-11 h-11 rounded-full bg-white/15 border border-white/20 flex items-center justify-center backdrop-blur-sm group-hover:bg-white/25 group-hover:scale-110 transition-all duration-200">
                                    <Icon name="play_arrow" className="w-5 h-5 text-white fill-white stroke-none translate-x-[1.5px]" />
                                </div>
                            </div>
                            <span className="text-white font-bold text-[9px] tracking-[0.2em] uppercase mt-2.5 opacity-80 font-mono">Product Demo</span>
                        </div>
                    </motion.div>
                </div>

                {/* Drifting Wine/Lime Gradient Orbs */}
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-red-700/15 blur-[90px] rounded-full pointer-events-none animate-orb-drift" />
                <div className="absolute -bottom-24 left-12 w-64 h-64 bg-[#CBFF2E]/[0.06] blur-[90px] rounded-full pointer-events-none animate-orb-drift" />
            </motion.div>

            {/* Setup Steps Section */}
            <div className="space-y-10 relative">

                {/* Step 1: Setup Environment */}
                <div className="relative pl-14 sm:pl-16 border-l border-white/10 pb-10">
                    {/* Animated Laser Lime vertical progress rail */}
                    <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: railScale }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute left-[-1px] top-0 bottom-0 w-[2px] origin-top bg-gradient-to-b from-[#CBFF2E] via-[#CBFF2E]/60 to-red-500/40"
                    />

                    {/* Step 1 Circle Indicator */}
                    <div className={`absolute left-0 top-0 -translate-x-[20px] w-10 h-10 rounded-full border flex items-center justify-center shrink-0 shadow-inner z-10 transition-colors ${
                        step1Done
                            ? 'border-[#CBFF2E]/60 bg-[#0d1208]'
                            : 'border-red-500/40 bg-[#0A0A0A]'
                    }`}>
                        <AnimatePresence mode="wait" initial={false}>
                            {step1Done ? (
                                <motion.span
                                    key="step1-done"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={SPRING_POP}
                                    className="inline-flex"
                                >
                                    <Icon name="check" className="w-4 h-4 text-[#CBFF2E]" />
                                </motion.span>
                            ) : (
                                <motion.span key="step1-active" className="relative flex items-center justify-center">
                                    <RadarBeacon tone="crimson" size="md" />
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="pt-1">
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2 text-white font-sans">Setup your environment</h3>
                        <p className="text-neutral-400 text-[14px] sm:text-[15px] mb-5 font-sans">Get your FlowOps HQ API key &amp; create a new LLM integration</p>

                        <div className="bg-[#111111]/40 border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
                            {/* API Key Part */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Icon
                                        name={activeKeyPrefix ? 'check_circle' : 'vpn_key'}
                                        className={`w-5 h-5 ${activeKeyPrefix ? 'text-[#CBFF2E]' : 'text-red-400'}`}
                                    />
                                    <h4 className="font-bold text-[13.5px] text-white font-sans">
                                        {activeKeyPrefix ? 'Your FlowOps HQ API key is ready to use' : 'Generate an API key after registering a route'}
                                    </h4>
                                </div>
                                <p className="text-[12.5px] text-neutral-450 font-sans">Use this to authenticate all your requests to FlowOps HQ</p>

                                <div className="flex items-center gap-3 bg-black/60 border border-white/10 rounded-lg px-4 py-3 font-mono text-[13px] group hover:border-white/20 transition-colors shadow-inner">
                                    <AnimatePresence mode="wait" initial={false}>
                                        <motion.span
                                            key={showKey ? 'revealed' : 'masked'}
                                            initial={{ opacity: 0, y: -3 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 3 }}
                                            transition={{ duration: 0.14 }}
                                            className={`flex-grow tracking-wider ${activeKeyPrefix ? 'text-neutral-300' : 'text-neutral-500 italic'}`}
                                        >
                                            {displayedKey}
                                        </motion.span>
                                    </AnimatePresence>
                                    {activeKeyPrefix && (
                                        <div className="flex items-center gap-3 text-neutral-500">
                                            <motion.button
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => setShowKey(!showKey)}
                                                className="hover:text-white transition-colors cursor-pointer"
                                            >
                                                <Icon name={showKey ? 'visibility_off' : 'visibility'} className="w-4.5 h-4.5" />
                                            </motion.button>
                                            <motion.button
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => copyToClipboard(activeKeyPrefix, 'API Key', 'step1-key')}
                                                className="hover:text-white transition-colors cursor-pointer"
                                            >
                                                <AnimatePresence mode="wait" initial={false}>
                                                    {copiedTarget === 'step1-key' ? (
                                                        <motion.span
                                                            key="copied"
                                                            initial={{ scale: 0.6 }}
                                                            animate={{ scale: 1 }}
                                                            exit={{ scale: 0.6 }}
                                                            transition={SPRING_POP}
                                                            className="inline-flex text-[#CBFF2E]"
                                                        >
                                                            <Icon name="check" className="w-4.5 h-4.5" />
                                                        </motion.span>
                                                    ) : (
                                                        <motion.span key="copy" className="inline-flex">
                                                            <Icon name="content_copy" className="w-4.5 h-4.5" />
                                                        </motion.span>
                                                    )}
                                                </AnimatePresence>
                                            </motion.button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <hr className="border-white/5" />

                            {/* LLM Connect Part */}
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-bold text-[13.5px] text-white font-sans mb-1">Securely connect to your LLM</h4>
                                    <p className="text-[12.5px] text-neutral-450 font-sans leading-relaxed relative">
                                        We encrypt your original API keys and generate{' '}
                                        <span
                                            onMouseEnter={() => setShowDisposableTip(true)}
                                            onMouseLeave={() => setShowDisposableTip(false)}
                                            onFocus={() => setShowDisposableTip(true)}
                                            onBlur={() => setShowDisposableTip(false)}
                                            tabIndex={0}
                                            className="relative inline-block underline underline-offset-4 decoration-[#CBFF2E]/40 cursor-help hover:text-[#CBFF2E] transition-colors font-medium"
                                        >
                                            disposable keys
                                            <AnimatePresence>
                                                {showDisposableTip && (
                                                    <motion.span
                                                        variants={popoverVariant}
                                                        initial="initial"
                                                        animate="animate"
                                                        exit="exit"
                                                        className="absolute left-0 bottom-full mb-2 w-64 p-2.5 rounded-lg bg-[#08060a]/95 border border-red-900/50 text-[11px] text-neutral-300 shadow-2xl z-30 pointer-events-none leading-relaxed font-sans"
                                                    >
                                                        FlowOps virtual keys (<code className="text-[#CBFF2E]">flw_...</code>) are SHA-256 hashed at rest and can be revoked instantly without rotating upstream OpenAI/Gemini secrets.
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </span>
                                    </p>
                                </div>
                                <div className="relative group">
                                    <select
                                        value={selectedProvider}
                                        onChange={(e) => {
                                            const provider = e.target.value;
                                            if (provider !== 'Select new AI provider to integrate') {
                                                handleQuickIntegrate(provider);
                                                setSelectedProvider('Select new AI provider to integrate');
                                            }
                                        }}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 appearance-none text-neutral-300 text-[13px] focus:ring-1 focus:ring-[#CBFF2E]/30 focus:border-[#CBFF2E]/50 cursor-pointer transition-all hover:bg-black/60 font-sans"
                                    >
                                        <option value="Select new AI provider to integrate">Select new AI provider to integrate</option>
                                        <option value="OpenAI">OpenAI</option>
                                        <option value="Anthropic">Anthropic</option>
                                        <option value="Azure OpenAI">Azure OpenAI</option>
                                        <option value="Google Gemini">Google Gemini</option>
                                    </select>
                                    <Icon name="expand_more" className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/40 group-hover:text-white/70 group-hover:translate-y-[-40%] transition-all w-4.5 h-4.5" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Step 2: Integrate FlowOps HQ */}
                <div className="relative pl-14 sm:pl-16">
                    {/* Step 2 Circle Indicator */}
                    <div className={`absolute left-0 top-0 -translate-x-[20px] w-10 h-10 rounded-full border flex items-center justify-center shrink-0 shadow-inner z-10 transition-colors ${
                        step2Done
                            ? 'border-[#CBFF2E]/60 bg-[#0d1208]'
                            : step1Done
                            ? 'border-red-500/40 bg-[#0A0A0A]'
                            : 'border-white/10 bg-[#0A0A0A]'
                    }`}>
                        <AnimatePresence mode="wait" initial={false}>
                            {step2Done ? (
                                <motion.span
                                    key="step2-done"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={SPRING_POP}
                                    className="inline-flex"
                                >
                                    <Icon name="check" className="w-4 h-4 text-[#CBFF2E]" />
                                </motion.span>
                            ) : step1Done ? (
                                <motion.span key="step2-active" className="inline-flex">
                                    <RadarBeacon tone="crimson" size="md" />
                                </motion.span>
                            ) : (
                                <span key="step2-idle" className="w-2.5 h-2.5 rounded-full bg-white/30" />
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="pt-1">
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2 text-white font-sans">Integrate FlowOps HQ</h3>
                        <p className="text-neutral-400 text-[14px] sm:text-[15px] mb-5 font-sans">Choose a framework to integrate FlowOps HQ with. Then, make a test request from your AI app.</p>

                        <div className="bg-[#111111]/40 border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <AnimatePresence mode="wait" initial={false}>
                                    {step2Done ? (
                                        <motion.div
                                            key="verified"
                                            initial={{ opacity: 0, x: -6 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="flex items-center gap-2.5 text-[#CBFF2E]"
                                        >
                                            <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={SPRING_POP} className="inline-flex">
                                                <Icon name="check_circle" className="w-4.5 h-4.5" />
                                            </motion.span>
                                            <span className="font-semibold text-[12.5px] font-sans">
                                                Live request verified · {step2TestResult.elapsedMs}ms
                                            </span>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="listening"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex items-center gap-3"
                                        >
                                            <div className="w-4 h-4 border-2 border-red-500/25 border-t-[#CBFF2E] rounded-full animate-spin" />
                                            <span className="text-white/60 font-medium text-[12.5px] font-sans">Listening for requests from your app...</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                <a className="text-[12px] flex items-center gap-1.5 text-neutral-450 hover:text-white transition-colors font-bold font-sans" href="#/help">
                                    Need Help? <Icon name="help" className="w-4 h-4" />
                                </a>
                            </div>

                            {/* Options Selectors */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="relative group">
                                    <select
                                        value={integrationLang}
                                        onChange={(e) => setIntegrationLang(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 appearance-none text-white text-[13px] hover:border-white/20 focus:border-[#CBFF2E]/50 focus:outline-none transition-all font-sans cursor-pointer"
                                    >
                                        <option value="NodeJS">NodeJS</option>
                                        <option value="Python">Python</option>
                                        <option value="Curl">Curl</option>
                                    </select>
                                    <Icon name="expand_more" className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-white/40 w-4 h-4 group-hover:translate-y-[-40%] transition-transform" />
                                </div>
                                <div className="relative group">
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 appearance-none text-white text-[13px] hover:border-white/20 focus:border-[#CBFF2E]/50 focus:outline-none transition-all font-sans cursor-pointer"
                                    >
                                        <option value="flowops-smart">flowops-smart (Default Smart Classifier)</option>
                                        <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                                        <option value="gpt-4o">gpt-4o</option>
                                        <option value="claude-3-5-sonnet">claude-3-5-sonnet</option>
                                    </select>
                                    <Icon name="expand_more" className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-white/40 w-4 h-4 group-hover:translate-y-[-40%] transition-transform" />
                                </div>
                            </div>

                            {/* Code Snippet Box */}
                            <div className="bg-black/60 border border-white/10 rounded-xl overflow-hidden font-mono shadow-inner group relative">
                                <div className="flex justify-between items-center px-4 py-2 border-b border-white/5 bg-white/[0.02]">
                                    <span className="text-[11px] text-neutral-500 font-bold uppercase tracking-wider">{integrationLang} Snippet</span>
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => copyToClipboard(codeSnippets[integrationLang], 'Integration code', 'step2-code')}
                                        className="text-neutral-500 hover:text-white p-1 hover:bg-white/5 rounded transition-colors cursor-pointer"
                                    >
                                        {copiedTarget === 'step2-code' ? (
                                            <Icon name="check" className="w-3.5 h-3.5 text-[#CBFF2E]" />
                                        ) : (
                                            <Icon name="content_copy" className="w-3.5 h-3.5" />
                                        )}
                                    </motion.button>
                                </div>
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.pre
                                        key={`${integrationLang}-${selectedModel}`}
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.16 }}
                                        className="p-5 text-[12.5px] leading-relaxed text-neutral-300 overflow-x-auto whitespace-pre-wrap font-mono"
                                    >
                                        <code>{codeSnippets[integrationLang]}</code>
                                    </motion.pre>
                                </AnimatePresence>
                            </div>

                            {/* Live Step 2 Test Bar & Result */}
                            <div className="rounded-xl border border-white/10 bg-[#0b0b0b] p-4 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                                    <input
                                        type="password"
                                        value={sessionTestKey}
                                        onChange={(e) => {
                                            setSessionTestKey(e.target.value);
                                            if (e.target.value.trim()) {
                                                sessionStorage.setItem('flowops_last_test_key', e.target.value.trim());
                                            }
                                        }}
                                        placeholder="Paste flw_... virtual key (auto-fills after Step 1 key creation)"
                                        className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-[12px] font-mono text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#CBFF2E]/60"
                                    />
                                    <motion.button
                                        whileTap={{ scale: 0.97 }}
                                        type="button"
                                        disabled={isTestingStep2}
                                        onClick={handleRunStep2Test}
                                        className={`relative overflow-hidden px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded-lg font-sans font-bold text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 shrink-0 ${
                                            isTestingStep2 ? 'aurora-shimmer' : ''
                                        }`}
                                    >
                                        {isTestingStep2 ? (
                                            <>
                                                <Icon name="autorenew" className="w-3.5 h-3.5 animate-spin text-black" />
                                                Testing...
                                            </>
                                        ) : (
                                            <>
                                                <Icon name="play_arrow" className="w-3.5 h-3.5 text-black" />
                                                Test Request
                                            </>
                                        )}
                                    </motion.button>
                                </div>

                                <AnimatePresence>
                                    {step2TestResult && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.985 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -4 }}
                                            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                                            className="rounded-lg border border-white/10 bg-[#111111] p-3.5 space-y-2"
                                        >
                                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                                                <span
                                                    className={`px-2 py-0.5 rounded font-bold border ${
                                                        step2TestResult.ok
                                                            ? 'bg-[#CBFF2E]/15 border-[#CBFF2E]/35 text-[#CBFF2E]'
                                                            : 'bg-red-500/15 border-red-500/30 text-red-400'
                                                    }`}
                                                >
                                                    HTTP {step2TestResult.status || 'ERR'}
                                                </span>
                                                <span className="text-neutral-400 tabular-nums">{step2TestResult.elapsedMs}ms</span>
                                                {step2TestResult.provider && (
                                                    <motion.span
                                                        initial={{ opacity: 0, x: -6 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.04 }}
                                                        className="px-2 py-0.5 rounded bg-[#CBFF2E]/10 border border-[#CBFF2E]/25 text-[#CBFF2E]"
                                                    >
                                                        provider: {step2TestResult.provider}
                                                    </motion.span>
                                                )}
                                                {step2TestResult.modelSelected && (
                                                    <motion.span
                                                        initial={{ opacity: 0, x: -6 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.08 }}
                                                        className="px-2 py-0.5 rounded bg-[#CBFF2E]/10 border border-[#CBFF2E]/25 text-[#CBFF2E]"
                                                    >
                                                        model: {step2TestResult.modelSelected}
                                                    </motion.span>
                                                )}
                                                {step2TestResult.classifierTier && (
                                                    <motion.span
                                                        initial={{ opacity: 0, x: -6 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.12 }}
                                                        className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300"
                                                    >
                                                        tier: {step2TestResult.classifierTier}
                                                    </motion.span>
                                                )}
                                            </div>
                                            {step2TestResult.routerReason && (
                                                <p className="text-[11px] font-mono text-[#CBFF2E]/90">
                                                    {step2TestResult.routerReason}
                                                </p>
                                            )}
                                            <p className="text-[12.5px] font-sans text-neutral-100 whitespace-pre-wrap">
                                                {step2TestResult.content}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                                <motion.button
                                    whileTap={{ scale: 0.97 }}
                                    className="text-[12.5px] text-neutral-500 hover:text-white transition-colors cursor-pointer font-bold font-sans"
                                >
                                    Skip this step
                                </motion.button>
                            </div>

                            {/* Help Banner */}
                            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-5 flex gap-4 items-start hover:border-white/10 transition-colors">
                                <Icon name="help" className="w-5 h-5 text-neutral-500 shrink-0 mt-0.5" />
                                <p className="text-[13px] text-neutral-405 leading-relaxed font-sans">
                                    Having trouble? Check out our documentation for help with a specific integration.
                                    <a className="group text-white hover:underline ml-1 font-semibold inline-flex items-center gap-0.5" href="#/docs">
                                        View Docs <Icon name="open_in_new" className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Quick Integration Dialog Modal */}
            <AnimatePresence>
                {isIntegrateOpen && (
                    <motion.div
                        key="quick-int-backdrop"
                        variants={modalBackdropVariant}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        onClick={() => setIsIntegrateOpen(false)}
                        className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            layout
                            key="quick-int-dialog"
                            variants={modalDialogVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={SPRING_MODAL}
                            onClick={(e) => e.stopPropagation()}
                            className={`bg-[#08060a]/95 border border-[rgba(153,27,27,0.3)] rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_25px_rgba(239,68,68,0.12)] backdrop-blur-2xl w-full max-h-[90vh] overflow-hidden flex flex-col ${
                                quickCreatedKey ? 'max-w-2xl' : 'max-w-lg'
                            }`}
                        >
                            <div className="px-6 py-4 border-b border-[rgba(153,27,27,0.2)] flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                                        <Icon name={quickCreatedKey ? 'key' : 'auto_awesome'} className="w-4 h-4 text-red-400" />
                                    </div>
                                    <h3 className="font-bold text-[16px] text-white font-sans">
                                        {quickCreatedKey ? `${integratingProvider} API Key Generated` : `Connect ${integratingProvider}`}
                                    </h3>
                                </div>
                                <motion.button
                                    whileHover={{ rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setIsIntegrateOpen(false)}
                                    className="text-neutral-400 hover:text-white transition-colors rounded p-1 hover:bg-white/10 cursor-pointer"
                                    aria-label="Close modal"
                                >
                                    <Icon name="close" className="w-5 h-5" />
                                </motion.button>
                            </div>

                            <AnimatePresence mode="wait">
                                {!quickCreatedKey ? (
                                    <motion.div
                                        key="pre-mint"
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -8 }}
                                        transition={{ duration: 0.18 }}
                                        className="p-6 space-y-4 font-sans text-[13px] text-neutral-300 overflow-y-auto"
                                    >
                                        <p className="leading-relaxed">
                                            FlowOps HQ will instantly register a live gateway route context and generate a fresh API key for your <strong>{integratingProvider}</strong> apps.
                                        </p>
                                        <div className="p-4 rounded-xl bg-[#060507] border border-[rgba(153,27,27,0.3)] space-y-2.5">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wide">Drop-in Base URL</span>
                                                <span className="font-mono text-[#CBFF2E]">/v1/chat/completions</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wide">Target Upstream URL</span>
                                                <span className="font-mono text-neutral-300 text-xs">{providerBaseUrls[integratingProvider]}</span>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-[rgba(153,27,27,0.2)] flex items-center justify-end gap-3">
                                            <motion.button
                                                whileTap={{ scale: 0.97 }}
                                                type="button"
                                                onClick={() => setIsIntegrateOpen(false)}
                                                className="px-4 py-2 border border-[rgba(153,27,27,0.3)] rounded-lg bg-red-950/20 hover:bg-red-950/40 font-sans font-bold text-[12px] text-white transition-colors cursor-pointer"
                                            >
                                                Cancel
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.97 }}
                                                onClick={confirmQuickIntegrate}
                                                disabled={createApiMutation.isPending || createKeyMutation.isPending}
                                                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.35)] rounded-lg font-sans font-bold text-[12px] transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                                            >
                                                {(createApiMutation.isPending || createKeyMutation.isPending) && <Icon name="autorenew" className="w-3.5 h-3.5 animate-spin" />}
                                                Activate Route &amp; Key
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="post-mint"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <GeneratedKeyView
                                            rawKey={quickCreatedKey.rawKey}
                                            keyName={quickCreatedKey.key?.name || `${integratingProvider} Quickstart Key`}
                                            routeName={`${integratingProvider} Gateway`}
                                            defaultModel={selectedModel || 'flowops-smart'}
                                            onClose={() => setIsIntegrateOpen(false)}
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
