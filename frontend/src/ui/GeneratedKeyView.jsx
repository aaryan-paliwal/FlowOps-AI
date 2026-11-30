import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import { RadarBeacon } from './MotionPrimitives';
import { EASE_OUT_EXPO, SPRING_POP, SPRING_SNAPPY } from './motionTokens';

/**
 * Google AI Studio-inspired modal body for displaying a newly generated API key once,
 * alongside a prominent primary "Copy API Key" action and readable copyable code snippets.
 */
export function GeneratedKeyView({
    rawKey,
    keyName,
    routeName,
    defaultModel = 'flowops-smart',
    onClose,
}) {
    const [isKeyVisible, setIsKeyVisible] = useState(true);
    const [copiedTarget, setCopiedTarget] = useState(null);
    const [activeTab, setActiveTab] = useState('openai');

    const gatewayBaseUrl = 'http://localhost:5000/v1';
    const chatEndpoint = `${gatewayBaseUrl}/chat/completions`;

    const snippets = {
        openai: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "${gatewayBaseUrl}",
  apiKey: "${rawKey}",
});

const response = await client.chat.completions.create({
  model: "${defaultModel}",
  max_tokens: 300,
  messages: [{ role: "user", content: "Hello FlowOps HQ!" }],
});

console.log(response.choices[0].message.content);`,

        powershell: `curl.exe -i -X POST "${chatEndpoint}" \`
  -H "Content-Type: application/json" \`
  -H "Authorization: Bearer ${rawKey}" \`
  -d '{"model":"${defaultModel}","max_tokens":300,"messages":[{"role":"user","content":"Hello FlowOps HQ!"}]}'`,

        bash: `curl -i -X POST ${chatEndpoint} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${rawKey}" \\
  -d '{
    "model": "${defaultModel}",
    "max_tokens": 300,
    "messages": [{"role": "user", "content": "Hello FlowOps HQ!"}]
  }'`,

        byok: `curl -i -X POST ${chatEndpoint} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${rawKey}" \\
  -H "x-gemini-key: YOUR_UPSTREAM_GEMINI_KEY" \\
  -d '{
    "model": "${defaultModel}",
    "max_tokens": 300,
    "messages": [{"role": "user", "content": "Hello FlowOps HQ!"}]
  }'`,
    };

    const tabs = [
        { id: 'openai', label: 'OpenAI SDK' },
        { id: 'powershell', label: 'cURL (PowerShell)' },
        { id: 'bash', label: 'cURL (Bash)' },
        { id: 'byok', label: 'BYOK Header' },
    ];

    const copyText = async (text, target, successMsg) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedTarget(target);
            toast.success(successMsg);
            setTimeout(() => {
                setCopiedTarget((prev) => (prev === target ? null : prev));
            }, 2000);
        } catch {
            toast.error('Clipboard permission denied. Please select and copy manually.');
        }
    };

    const maskedDisplay = rawKey
        ? `${rawKey.slice(0, 12)}${'•'.repeat(Math.max(12, rawKey.length - 16))}${rawKey.slice(-4)}`
        : '';

    return (
        <div className="p-6 space-y-5 overflow-y-auto">
            {/* Key Context Metadata Row */}
            {(keyName || routeName) && (
                <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="flex flex-wrap items-center justify-between gap-2 pb-1"
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#CBFF2E]/10 border border-[#CBFF2E]/30 text-[#CBFF2E] text-[11px] font-semibold font-sans">
                            <RadarBeacon tone="lime" size="sm" />
                            Key active immediately
                        </span>
                        {keyName && (
                            <span className="text-[12.5px] font-semibold text-white font-sans">
                                {keyName}
                            </span>
                        )}
                    </div>
                    {routeName && (
                        <span className="text-[11.5px] font-mono text-neutral-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
                            Route: {routeName}
                        </span>
                    )}
                </motion.div>
            )}

            {/* Security Storage Warning Banner */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: 0.05, ease: EASE_OUT_EXPO }}
                className="bg-red-950/30 border border-red-500/35 rounded-xl p-4 flex items-start gap-3 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
            >
                <Icon name="warning" className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <p className="font-bold text-[13px] font-sans text-red-300">
                        Secure Key Storage Warning
                    </p>
                    <p className="text-[12.5px] font-sans leading-relaxed text-red-100/90">
                        For security compliance, we do not store this private token key in plaintext.{' '}
                        <strong className="font-bold text-white">
                            You will not be able to retrieve or view it again after closing this window.
                        </strong>{' '}
                        Please copy it immediately to a password manager or your local environment secrets.
                    </p>
                </div>
            </motion.div>

            {/* Primary API Key Field & Copy Action */}
            <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24, delay: 0.1, ease: EASE_OUT_EXPO }}
                className="space-y-2"
            >
                <div className="flex items-center justify-between gap-2">
                    <label className="text-[11.5px] font-bold text-neutral-300 uppercase tracking-wider font-sans">
                        Your API Key
                    </label>
                    <span className="text-[11.5px] font-sans text-neutral-400">
                        Shown once · Use as Bearer token
                    </span>
                </div>

                <div className="relative overflow-hidden bg-[#060507] border border-[rgba(153,27,27,0.3)] rounded-xl p-2 flex flex-col sm:flex-row sm:items-center gap-2">
                    {/* 1-shot Laser Lime minting sheen */}
                    <motion.span
                        initial={{ x: '-100%', opacity: 0.7 }}
                        animate={{ x: '200%', opacity: 0 }}
                        transition={{ duration: 0.7, delay: 0.15, ease: EASE_OUT_EXPO }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#CBFF2E]/25 to-transparent"
                    />
                    <div className="flex-1 min-w-0 flex items-center gap-2 bg-black/60 border border-[rgba(153,27,27,0.2)] rounded-lg px-3 py-2.5">
                        <Icon name="key" className="w-4 h-4 text-[#CBFF2E] shrink-0" />
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={isKeyVisible ? 'raw' : 'masked'}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.12 }}
                                className="flex-1 min-w-0 font-mono text-[13px] text-white overflow-x-auto whitespace-nowrap select-all"
                            >
                                {isKeyVisible ? rawKey : maskedDisplay}
                            </motion.span>
                        </AnimatePresence>
                        <motion.button
                            whileTap={{ scale: 0.88 }}
                            type="button"
                            onClick={() => setIsKeyVisible((v) => !v)}
                            className="text-neutral-400 hover:text-white p-1 rounded hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                            title={isKeyVisible ? 'Hide API key' : 'Show API key'}
                            aria-label={isKeyVisible ? 'Hide API key' : 'Show API key'}
                        >
                            <Icon name={isKeyVisible ? 'visibility_off' : 'visibility'} className="w-4 h-4" />
                        </motion.button>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => copyText(rawKey, 'key', 'API key copied to clipboard!')}
                        className={`px-4 py-2.5 rounded-lg font-sans font-bold text-[12.5px] transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm ${
                            copiedTarget === 'key'
                                ? 'bg-[#CBFF2E] text-black shadow-[0_0_16px_#CBFF2E]'
                                : 'bg-[#CBFF2E] text-black hover:bg-[#b8ea25]'
                        }`}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            {copiedTarget === 'key' ? (
                                <motion.span
                                    key="key-copied"
                                    initial={{ scale: 0.5, rotate: -15 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={SPRING_POP}
                                    className="inline-flex"
                                >
                                    <Icon name="check" className="w-4 h-4" />
                                </motion.span>
                            ) : (
                                <motion.span key="key-copy" className="inline-flex">
                                    <Icon name="content_copy" className="w-4 h-4" />
                                </motion.span>
                            )}
                        </AnimatePresence>
                        {copiedTarget === 'key' ? 'Copied Key' : 'Copy API Key'}
                    </motion.button>
                </div>
            </motion.div>

            {/* Quickstart Code Snippet Card */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.14, ease: EASE_OUT_EXPO }}
                className="space-y-2 border-t border-[rgba(153,27,27,0.2)] pt-4"
            >
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[12.5px] font-semibold text-neutral-200 font-sans">
                        <Icon name="terminal" className="w-4 h-4 text-[#CBFF2E]" />
                        <span>Quickstart Code</span>
                    </div>
                    <span className="text-[11.5px] font-mono text-neutral-400">
                        Base URL: {gatewayBaseUrl}
                    </span>
                </div>

                <div className="bg-[#060507] border border-[rgba(153,27,27,0.3)] rounded-xl overflow-hidden">
                    <div className="px-3 py-2 bg-[#08060a] border-b border-[rgba(153,27,27,0.2)] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                            {tabs.map((tab) => {
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`relative px-2.5 py-1 rounded-md text-[11.5px] font-sans font-semibold transition-colors cursor-pointer ${
                                            active
                                                ? 'text-white'
                                                : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
                                        }`}
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId="generated-key-tab"
                                                transition={SPRING_SNAPPY}
                                                className="absolute inset-0 rounded-md bg-white/15 border border-white/15"
                                            />
                                        )}
                                        <span className="relative z-10">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() =>
                                copyText(snippets[activeTab], 'code', 'Code snippet copied to clipboard!')
                            }
                            className={`px-3 py-1.5 rounded-md border text-[12px] font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                                copiedTarget === 'code'
                                    ? 'bg-[#CBFF2E]/15 border-[#CBFF2E]/40 text-[#CBFF2E]'
                                    : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                            }`}
                        >
                            <Icon
                                name={copiedTarget === 'code' ? 'check' : 'content_copy'}
                                className="w-3.5 h-3.5"
                            />
                            {copiedTarget === 'code' ? 'Copied Code' : 'Copy Code'}
                        </motion.button>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                        <motion.pre
                            key={activeTab}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.14 }}
                            className="p-4 overflow-x-auto font-mono text-[12.5px] leading-6 text-neutral-100 select-all"
                        >
                            {snippets[activeTab]}
                        </motion.pre>
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Footer Action */}
            <div className="pt-2 border-t border-[rgba(153,27,27,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-[11.5px] font-sans text-neutral-400">
                    Need to test multiple customer providers? Pass <code className="font-mono text-[#CBFF2E]">x-openai-key</code>, <code className="font-mono text-[#CBFF2E]">x-gemini-key</code>, or <code className="font-mono text-[#CBFF2E]">x-custom-key</code> headers.
                </span>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.35)] rounded-lg font-sans font-bold text-[12.5px] transition-colors cursor-pointer shrink-0"
                >
                    I Have Safely Stored This Key
                </motion.button>
            </div>
        </div>
    );
}
