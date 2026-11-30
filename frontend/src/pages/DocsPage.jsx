import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '../ui/Icon';
import DocsLayout from '../ui/DocsLayout';
import { EASE_OUT_EXPO, SPRING_SNAPPY, tabPanelVariant } from '../ui/motionTokens';
import toast from 'react-hot-toast';

function SectionIntroduction() {
    const handleCopyPage = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Page link copied to clipboard!');
    };

    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            {/* Breadcrumb & Header Section */}
            <div className="mb-8 font-sans">
                <div className="flex items-center text-sm font-medium text-neutral-400 mb-4">
                    <span>Introduction</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <Icon name="book" className="text-[28px] text-white" />
                        <h1 className="text-3xl font-bold tracking-tight text-white">
                            What is FlowOps HQ?
                        </h1>
                    </div>
                    <button 
                        onClick={handleCopyPage}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 text-[13px] text-neutral-300 hover:text-white hover:bg-white/5 transition-colors self-start sm:self-auto"
                    >
                        <Icon name="content_copy" className="text-[16px]" />
                        Copy page
                        <Icon name="expand_more" className="text-[16px] ml-1" />
                    </button>
                </div>

                <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                    FlowOps HQ is a unified AI Control Plane built for modern engineering teams. As enterprises scale their AI capabilities, managing multiple LLM providers, ensuring reliability, and maintaining visibility becomes impossibly complex. FlowOps solves this by providing a high-performance routing layer, enterprise-grade observability, and a unified catalog of over 250+ AI models. 
                </p>
                <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                    Our platform empowers you to rapidly prototype, securely deploy, and precisely monitor Generative AI features in production—without getting locked into a single ecosystem.
                </p>
            </div>

            {/* Architecture Overview */}
            <div className="space-y-4 mb-12">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-4 text-white font-sans flex items-center gap-2">
                    <Icon name="architecture" className="text-[24px] text-[#CBFF2E]" />
                    Platform Architecture
                </h3>
                <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-6">
                    FlowOps operates as a transparent proxy between your application and your AI providers. Our edge-optimized architecture guarantees sub-millisecond overhead while executing advanced features like semantic caching and fallback routing.
                </p>
                
                <div className="relative w-full h-[300px] rounded-2xl bg-[#0a0a0a] border border-white/10 flex items-center justify-center p-6 mb-6 overflow-hidden">
                    <div className="text-center space-y-5 relative z-10">
                        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-neutral-400">
                            <motion.div
                                whileHover={{ y: -3, borderColor: 'rgba(255,255,255,0.25)' }}
                                transition={SPRING_SNAPPY}
                                className="p-4 border border-white/10 rounded-xl bg-white/5 text-white font-semibold text-sm"
                            >
                                Your App
                            </motion.div>
                            <svg className="w-10 h-4 text-[#CBFF2E]/70 hidden sm:block" viewBox="0 0 40 16" fill="none">
                                <line x1="0" y1="8" x2="34" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="animate-dash-flow" />
                                <path d="M32 4L38 8L32 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <motion.div
                                whileHover={{ y: -3, boxShadow: '0 0 24px rgba(203,255,46,0.22)' }}
                                transition={SPRING_SNAPPY}
                                className="p-4 border border-[#CBFF2E]/35 rounded-xl bg-[#CBFF2E]/10 text-[#CBFF2E] font-bold text-sm"
                            >
                                FlowOps Gateway
                            </motion.div>
                            <svg className="w-10 h-4 text-red-400/75 hidden sm:block" viewBox="0 0 40 16" fill="none">
                                <line x1="0" y1="8" x2="34" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="animate-dash-flow" />
                                <path d="M32 4L38 8L32 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <motion.div
                                whileHover={{ y: -3, borderColor: 'rgba(239,68,68,0.4)' }}
                                transition={SPRING_SNAPPY}
                                className="p-4 border border-white/10 rounded-xl bg-white/5 text-white font-semibold text-sm"
                            >
                                LLM Providers
                            </motion.div>
                        </div>
                        <p className="text-sm font-mono text-neutral-500 mt-4">Low Latency • High Availability • Total Control</p>
                    </div>
                </div>
            </div>

            {/* Documentation Index */}
            <div className="space-y-4 mb-10">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2 text-white font-sans flex items-center gap-2">
                    <Icon name="list_alt" className="text-[24px] text-red-400" />
                    Documentation Index
                </h3>
                <p className="text-[16px] text-neutral-400 leading-relaxed font-sans">
                    Fetch the complete API specification at: <a href="#" className="text-[#CBFF2E] hover:underline">https://docs.flowopshq.com/api/v1/openapi.json</a>
                </p>
                <p className="text-[16px] text-neutral-400 leading-relaxed font-sans">
                    Use our OpenAPI spec to instantly generate client libraries in your preferred language.
                </p>
            </div>
        </div>
    );
}

function SectionFirstRequest() {
    const [activeTab, setActiveTab] = useState('Python');
    
    const handleCopyCode = () => {
        toast.success('Code copied!');
    };

    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <div className="mb-8 font-sans">
                <div className="flex items-center text-sm font-medium text-neutral-400 mb-4">
                    <span>Introduction</span>
                    <Icon name="chevron_right" className="text-[16px] mx-1" />
                    <span className="text-white">Make Your First Request</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-6">Make Your First Request</h1>
                <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                    FlowOps HQ is designed to be a drop-in replacement for your existing OpenAI or Anthropic SDKs. By simply changing the base URL and adding our SDK, you gain instant access to our entire suite of gateway features.
                </p>
            </div>

            <div className="space-y-6 mb-12">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2 text-white font-sans flex items-center gap-2">
                    <Icon name="code" className="text-[24px] text-[#CBFF2E]" />
                    Integrate in 3 Lines of Code
                </h3>

                <div className="border border-white/10 rounded-xl overflow-hidden bg-[#0A0A0A]">
                    {/* Tabs */}
                    <div className="flex items-center gap-6 px-4 border-b border-white/5 bg-[#111] overflow-x-auto text-[13px] font-medium custom-scrollbar">
                        {['Python', 'NodeJS', 'REST API'].map(tab => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-3 px-1 whitespace-nowrap transition-colors relative cursor-pointer ${activeTab === tab ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
                            >
                                {tab}
                                {activeTab === tab && (
                                    <motion.div
                                        layoutId="docs-lang-tab"
                                        transition={SPRING_SNAPPY}
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#CBFF2E]"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                    {/* Code Editor Area */}
                    <div className="relative p-4 font-mono text-[13px] leading-loose text-neutral-300 overflow-x-auto">
                        <button onClick={handleCopyCode} className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-1.5 rounded border border-white/5 cursor-pointer">
                            <Icon name="content_copy" className="text-[16px]" />
                        </button>
                        <AnimatePresence mode="wait">
                        {activeTab === 'Python' ? (
<motion.pre
    key="Python"
    variants={tabPanelVariant}
    initial="hidden"
    animate="visible"
    exit="exit"
>
<span className="text-red-400">from</span> flowops <span className="text-red-400">import</span> FlowOps{'\n\n'}
client = FlowOps({'\n'}
    api_key=<span className="text-[#CBFF2E]/85">"YOUR_FLOWOPS_API_KEY"</span>,{'\n'}
    provider=<span className="text-[#CBFF2E]/85">"openai"</span>{'\n'}
){'\n\n'}
response = client.chat.completions.create({'\n'}
    model=<span className="text-[#CBFF2E]/85">"gpt-4"</span>,{'\n'}
    messages=[{'\n'}
        {'{'}<span className="text-[#CBFF2E]">"role"</span>: <span className="text-[#CBFF2E]/85">"system"</span>, <span className="text-[#CBFF2E]">"content"</span>: <span className="text-[#CBFF2E]/85">"You are a helpful assistant."</span>{'}'},{'\n'}
        {'{'}<span className="text-[#CBFF2E]">"role"</span>: <span className="text-[#CBFF2E]/85">"user"</span>, <span className="text-[#CBFF2E]">"content"</span>: <span className="text-[#CBFF2E]/85">"Hello!"</span>{'}'}{'\n'}
    ]{'\n'}
){'\n'}
<span className="text-white">print</span>(response.choices[<span className="text-red-400">0</span>].message.content)
</motion.pre>
                        ) : (
                            <motion.pre
                                key={activeTab}
                                variants={tabPanelVariant}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="text-neutral-500"
                            >
// Example code for {activeTab} is currently being updated.
                            </motion.pre>
                        )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SectionFeatures() {
    const features = [
        { title: "Semantic Caching", desc: "Cache responses based on semantic meaning to reduce latency and costs by up to 90%.", icon: "memory" },
        { title: "Smart Fallbacks", desc: "Automatically route traffic to backup models (e.g., GPT-4 -> Claude 3) when an outage occurs.", icon: "call_split" },
        { title: "Load Balancing", desc: "Distribute your traffic across multiple API keys to bypass rate limits.", icon: "balance" },
        { title: "Prompt Management", desc: "Version control and deploy your prompts without changing code.", icon: "text_snippet" },
    ];

    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-6">FlowOps Features</h1>
            <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                Explore the powerful built-in features that make FlowOps the ultimate control plane for AI teams.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((f, idx) => (
                    <motion.div
                        key={f.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                        whileHover={{ y: -3 }}
                        className="p-6 border border-white/10 bg-white/5 rounded-2xl hover:bg-white/10 hover:border-[#CBFF2E]/30 transition-colors"
                    >
                        <Icon name={f.icon} className="text-[32px] text-[#CBFF2E] mb-4" />
                        <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                        <p className="text-sm text-neutral-400 leading-relaxed">{f.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

function SectionObservability() {
    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-6">Observability</h1>
            <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                Gain unprecedented insight into your AI traffic. FlowOps automatically logs every request, response, token count, latency, and cost across all your providers in one unified dashboard.
            </p>
            <div className="space-y-6">
                <div className="p-6 border border-white/10 bg-black/40 rounded-2xl">
                    <h3 className="text-lg font-bold text-white mb-2">Cost Tracking</h3>
                    <p className="text-sm text-neutral-400 mb-4">Track spend at the user, workspace, and prompt level.</p>
                </div>
                <div className="p-6 border border-white/10 bg-black/40 rounded-2xl">
                    <h3 className="text-lg font-bold text-white mb-2">Latency Metrics</h3>
                    <p className="text-sm text-neutral-400 mb-4">Identify bottlenecks with P95 and P99 latency charts.</p>
                </div>
            </div>
        </div>
    );
}

function SectionAIGateway() {
    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-6">AI Gateway</h1>
            <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                The FlowOps AI Gateway is a lightning-fast reverse proxy that intercepts your AI requests to apply middleware like rate-limiting, caching, and PII redaction securely at the edge.
            </p>
        </div>
    );
}

function SectionModelCatalog() {
    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-6">Model Catalog</h1>
            <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                FlowOps supports over 250+ foundation models out of the box. Use our unified API format to seamlessly switch between OpenAI, Anthropic, Google Gemini, Meta Llama, and more.
            </p>
        </div>
    );
}

function SectionMCPGateway() {
    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-6">MCP Gateway</h1>
            <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                Deploy and manage Model Context Protocol (MCP) servers securely. Expose local or cloud tools to your agents through our zero-trust proxy layer.
            </p>
        </div>
    );
}

function SectionAgentGateway() {
    return (
        <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-6">Agent Gateway</h1>
            <p className="text-[16px] text-neutral-400 leading-relaxed font-sans mb-8">
                Govern your autonomous agents. Set guardrails, monitor infinite loops, and enforce human-in-the-loop approvals before sensitive actions are executed by your AI agents.
            </p>
        </div>
    );
}

export default function DocsPage() {
    const { sectionId } = useParams();

    const renderSection = () => {
        switch(sectionId) {
            case 'introduction':
                return <SectionIntroduction />;
            case 'first-request':
                return <SectionFirstRequest />;
            case 'features':
                return <SectionFeatures />;
            case 'observability':
                return <SectionObservability />;
            case 'ai-gateway':
                return <SectionAIGateway />;
            case 'model-catalog':
                return <SectionModelCatalog />;
            case 'mcp-gateway':
                return <SectionMCPGateway />;
            case 'agent-gateway':
                return <SectionAgentGateway />;
            default:
                return (
                    <div className="text-center py-20">
                        <h2 className="text-2xl font-bold text-white mb-2">Section Not Found</h2>
                        <p className="text-neutral-400">The documentation page you are looking for does not exist or is under construction.</p>
                    </div>
                );
        }
    };

    return (
        <DocsLayout>
            <AnimatePresence mode="wait">
                <motion.div
                    key={sectionId || 'not-found'}
                    variants={tabPanelVariant}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                >
                    {renderSection()}
                </motion.div>
            </AnimatePresence>
        </DocsLayout>
    );
}
