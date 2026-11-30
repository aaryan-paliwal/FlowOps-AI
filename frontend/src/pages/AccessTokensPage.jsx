import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '../ui/Icon';
import { Card } from '../ui/Card';
import { GeneratedKeyView } from '../ui/GeneratedKeyView';
import { AuroraSkeleton, RadarBeacon } from '../ui/MotionPrimitives';
import {
    EASE_OUT_EXPO,
    SPRING_MODAL,
    SPRING_POP,
    SPRING_SNAPPY,
    modalBackdropVariant,
    modalDialogVariant,
} from '../ui/motionTokens';
import { apiKeysService, apisService } from '../services/api';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../state/authStore';

export default function AccessTokensPage() {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [selectedApiId, setSelectedApiId] = useState('');
    const [generatedKeyDetails, setGeneratedKeyDetails] = useState(null);
    const [copiedKeyId, setCopiedKeyId] = useState(null);
    const [revokingId, setRevokingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState('desc');

    const displayName = user?.name || 'Developer';
    const displayInitial = displayName.charAt(0).toUpperCase();

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        }) + ', ' + d.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const formatKey = (prefix) => {
        if (!prefix) return '';
        if (prefix.length >= 8) {
            return `${prefix.substring(0, 3)}*****${prefix.substring(prefix.length - 3)}`;
        }
        return `${prefix}*****`;
    };

    const { data: apisResponse, isLoading: apisLoading } = useQuery({
        queryKey: ['apis'],
        queryFn: () => apisService.listApis()
    });
    const apisList = apisResponse?.data?.apis || [];

    const { data: keysResponse, isLoading: keysLoading } = useQuery({
        queryKey: ['apiKeys'],
        queryFn: () => apiKeysService.listKeys()
    });
    const keysList = keysResponse?.data?.keys || [];
    const filteredKeys = keysList
        .filter((t) => t.name?.toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });

    const createMutation = useMutation({
        mutationFn: (payload) => apiKeysService.createKey(payload),
        onSuccess: (res) => {
            if (res?.data?.rawKey) {
                sessionStorage.setItem('flowops_last_test_key', res.data.rawKey);
                window.dispatchEvent(new Event('flowops:test-key-updated'));
            }
            setGeneratedKeyDetails(res.data);
            queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
            toast.success('Access Token generated successfully!');
        },
        onError: (err) => {
            toast.error(err.message || 'Failed to generate token.');
        }
    });

    const revokeMutation = useMutation({
        mutationFn: (id) => apiKeysService.revokeKey(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
            toast.success('Token successfully revoked!');
            setRevokingId(null);
        },
        onError: (err) => {
            toast.error(err.message || 'Failed to revoke token.');
            setRevokingId(null);
        }
    });

    const handleCopy = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopiedKeyId(id);
        toast.success('Token copied to clipboard!');
        setTimeout(() => setCopiedKeyId(null), 2000);
    };

    const handleCreateKey = (e) => {
        e.preventDefault();
        if (!selectedApiId) {
            toast.error('Please select an API config context.');
            return;
        }
        if (!newKeyName.trim()) {
            toast.error('Please name your access token.');
            return;
        }
        createMutation.mutate({
            apiId: selectedApiId,
            name: newKeyName
        });
    };

    const handleCloseCreateModal = () => {
        setIsCreateOpen(false);
        setNewKeyName('');
        setSelectedApiId('');
        setGeneratedKeyDetails(null);
    };

    return (
        <div className="max-w-[1400px] mx-auto space-y-6">
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
            >
                <div className="font-sans mb-2">
                    <div className="flex items-center gap-3 mb-1">
                        <Icon name="key" className="w-7 h-7 text-[#CBFF2E]" />
                        <h1 className="text-3xl font-bold tracking-tight text-white">
                            API Keys
                        </h1>
                        {(keysLoading || apisLoading) && <Icon name="autorenew" className="w-4 h-4 animate-spin text-neutral-400" />}
                    </div>
                    <p className="text-[15px] text-neutral-450">Manage secure, hashed API keys for programmatic gateway routing integration.</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setIsCreateOpen(true)}
                    className="group flex items-center gap-2 bg-white hover:bg-[#CBFF2E] text-black px-5 py-2.5 rounded font-sans font-bold text-[13px] transition-colors shadow-sm cursor-pointer"
                >
                    <Icon name="key" className="w-4 h-4 group-hover:-rotate-12 transition-transform duration-150" />
                    Create New
                </motion.button>
            </motion.div>

            {/* Search Bar */}
            <div className="relative w-full group">
                <Icon name="search" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-[#CBFF2E] transition-colors" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-9 pr-9 py-2.5 bg-[#111111]/40 border border-white/5 rounded text-[13px] font-sans text-white placeholder-neutral-500 focus:outline-none focus:border-[#CBFF2E]/50 transition-colors"
                />
                <AnimatePresence>
                    {searchQuery && (
                        <motion.button
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                            transition={{ duration: 0.14 }}
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer p-0.5"
                            aria-label="Clear search"
                        >
                            <Icon name="close" className="w-3.5 h-3.5" />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>

            <Card interactive={false} className="flex flex-col p-0 overflow-hidden shadow-sm border border-white/5">
                <div className="overflow-x-auto">
                    <table className="w-full text-[13px] text-left whitespace-nowrap">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/2">
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="tag" className="w-3.5 h-3.5 text-neutral-500" />
                                        NAME
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="key" className="w-3.5 h-3.5 text-neutral-500" />
                                        KEY
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider cursor-pointer hover:text-white transition-colors group select-none"
                                    onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                                >
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="calendar_today" className="w-3.5 h-3.5 text-neutral-500 group-hover:text-neutral-400" />
                                        CREATED AT
                                        <motion.span
                                            animate={{ rotate: sortOrder === 'asc' ? 180 : 0 }}
                                            transition={SPRING_SNAPPY}
                                            className="inline-flex ml-0.5"
                                        >
                                            <Icon name="arrow_downward" className="w-3 h-3 text-neutral-500 group-hover:text-[#CBFF2E]" />
                                        </motion.span>
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="person" className="w-3.5 h-3.5 text-neutral-500" />
                                        CREATED BY
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="person" className="w-3.5 h-3.5 text-neutral-500" />
                                        OWNED BY
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="schedule" className="w-3.5 h-3.5 text-neutral-500" />
                                        LAST UPDATE
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="shield" className="w-3.5 h-3.5 text-neutral-500" />
                                        STATUS
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5">
                                        <Icon name="layers" className="w-3.5 h-3.5 text-neutral-500" />
                                        TYPE
                                    </div>
                                </th>
                                <th className="px-6 py-4 font-sans text-[11px] font-bold text-neutral-450 uppercase tracking-wider text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {keysLoading ? (
                                [0, 1, 2].map((idx) => (
                                    <tr key={idx}>
                                        <td colSpan="9" className="px-6 py-3">
                                            <AuroraSkeleton className="h-9 w-full rounded-lg" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredKeys.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-12 text-center text-neutral-500 font-sans">
                                        {searchQuery ? 'No programmatic keys matched your search.' : 'No active programmatic keys found. Click the button above to generate your first access token.'}
                                    </td>
                                </tr>
                            ) : (
                                <AnimatePresence initial={false}>
                                    {filteredKeys.map((t) => (
                                        <motion.tr
                                            key={t.id}
                                            layout
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: t.revoked ? 0.7 : 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                                            className="hover:bg-white/[0.02] transition-colors"
                                        >
                                            <td className="px-6 py-5 font-sans font-bold text-white">{t.name}</td>
                                            <td className="px-6 py-5 font-mono text-neutral-300">
                                                <div className="inline-flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded border border-white/5">
                                                    <span>{formatKey(t.keyPrefix)}</span>
                                                    <motion.button
                                                        whileTap={{ scale: 0.88 }}
                                                        onClick={() => handleCopy(t.keyPrefix, t.id)}
                                                        className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                                                        title="Copy key prefix"
                                                    >
                                                        {copiedKeyId === t.id ? (
                                                            <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={SPRING_POP} className="inline-flex">
                                                                <Icon name="check" className="w-3.5 h-3.5 text-[#CBFF2E]" />
                                                            </motion.span>
                                                        ) : (
                                                            <Icon name="content_copy" className="w-3.5 h-3.5" />
                                                        )}
                                                    </motion.button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 font-sans text-neutral-400">{formatDate(t.createdAt)}</td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-5 h-5 rounded-full bg-[#CBFF2E]/15 text-[#CBFF2E] border border-[#CBFF2E]/30 flex items-center justify-center text-[10px] font-bold font-mono">
                                                        {displayInitial}
                                                    </span>
                                                    <span className="text-white font-sans">{displayName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-5 h-5 rounded-full bg-[#CBFF2E]/15 text-[#CBFF2E] border border-[#CBFF2E]/30 flex items-center justify-center text-[10px] font-bold font-mono">
                                                        {displayInitial}
                                                    </span>
                                                    <span className="text-white font-sans">{displayName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 font-sans text-neutral-400">{formatDate(t.createdAt)}</td>
                                            <td className="px-6 py-5">
                                                <motion.span
                                                    key={t.revoked ? 'revoked' : 'active'}
                                                    initial={{ scale: 0.9, opacity: 0.7 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    transition={{ duration: 0.2 }}
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                                                        !t.revoked
                                                            ? 'bg-[#CBFF2E]/10 text-[#CBFF2E] border-[#CBFF2E]/25'
                                                            : 'bg-red-950/30 text-red-400 border-red-500/20'
                                                    }`}
                                                >
                                                    {!t.revoked ? (
                                                        <RadarBeacon tone="lime" size="sm" />
                                                    ) : (
                                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                                    )}
                                                    {!t.revoked ? 'Active' : 'Revoked'}
                                                </motion.span>
                                            </td>
                                            <td className="px-6 py-5 font-sans text-neutral-300 font-medium">User</td>
                                            <td className="px-6 py-5 text-right">
                                                {!t.revoked && (
                                                    <motion.button
                                                        whileTap={{ scale: 0.94 }}
                                                        onClick={() => {
                                                            if (window.confirm(`Are you absolutely sure you want to revoke "${t.name}"? Programmatic apps using this key will immediately start failing.`)) {
                                                                setRevokingId(t.id);
                                                                revokeMutation.mutate(t.id);
                                                            }
                                                        }}
                                                        disabled={revokingId === t.id}
                                                        className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-red-400 transition-colors font-bold font-sans cursor-pointer disabled:opacity-50"
                                                    >
                                                        {revokingId === t.id ? <Icon name="autorenew" className="w-3.5 h-3.5 animate-spin" /> : <Icon name="delete" className="w-3.5 h-3.5" />}
                                                        Revoke
                                                    </motion.button>
                                                )}
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Create Access Token Dialog Modal */}
            <AnimatePresence>
                {isCreateOpen && (
                    <motion.div
                        key="create-token-backdrop"
                        variants={modalBackdropVariant}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        onClick={handleCloseCreateModal}
                        className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            layout
                            key="create-token-dialog"
                            variants={modalDialogVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={SPRING_MODAL}
                            onClick={(e) => e.stopPropagation()}
                            className={`bg-[#08060a]/95 border border-[rgba(153,27,27,0.3)] rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_25px_rgba(239,68,68,0.12)] backdrop-blur-2xl w-full max-h-[90vh] overflow-hidden flex flex-col ${
                                generatedKeyDetails ? 'max-w-2xl' : 'max-w-lg'
                            }`}
                        >
                            <div className="px-6 py-4 border-b border-[rgba(153,27,27,0.2)] flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                                        <Icon name={generatedKeyDetails ? 'key' : 'auto_awesome'} className="w-4 h-4 text-red-400" />
                                    </div>
                                    <h3 className="font-bold text-[16px] text-white font-sans">
                                        {generatedKeyDetails ? 'API Key Generated' : 'Generate Gateway Token'}
                                    </h3>
                                </div>
                                <motion.button
                                    whileHover={{ rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleCloseCreateModal}
                                    className="text-neutral-400 hover:text-white transition-colors rounded p-1 hover:bg-white/10 cursor-pointer"
                                    aria-label="Close modal"
                                >
                                    <Icon name="close" className="w-5 h-5" />
                                </motion.button>
                            </div>

                            <AnimatePresence mode="wait">
                                {!generatedKeyDetails ? (
                                    <motion.form
                                        key="token-form"
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -8 }}
                                        transition={{ duration: 0.18 }}
                                        onSubmit={handleCreateKey}
                                        className="p-6 space-y-4 overflow-y-auto"
                                    >
                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wide font-sans">Select Target API Config Context</label>
                                            <select
                                                value={selectedApiId}
                                                onChange={(e) => setSelectedApiId(e.target.value)}
                                                className="w-full bg-[#060507] border border-[rgba(153,27,27,0.3)] rounded-lg px-3 py-2.5 text-[13px] font-sans font-medium text-white focus:outline-none focus:border-[#CBFF2E]/60 transition-colors cursor-pointer"
                                            >
                                                <option value="" className="bg-[#08060a]">-- Choose Configuration Context --</option>
                                                {apisList.map((api) => (
                                                    <option key={api.id} value={api.id} className="bg-[#08060a]">{api.name} (/v1 · {api.slug})</option>
                                                ))}
                                            </select>
                                            {apisList.length === 0 && !apisLoading && (
                                                <p className="text-[11.5px] text-[#CBFF2E] font-sans font-semibold flex items-center gap-1 mt-1">
                                                    <Icon name="info" className="w-3.5 h-3.5" />
                                                    Please configure a route context on the AI Gateways page first!
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wide font-sans">Access Token Name</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Production Core WebApp"
                                                value={newKeyName}
                                                onChange={(e) => setNewKeyName(e.target.value)}
                                                className="w-full bg-[#060507] border border-[rgba(153,27,27,0.3)] rounded-lg px-3 py-2.5 text-[13px] font-sans font-medium text-white placeholder-neutral-500 focus:outline-none focus:border-[#CBFF2E]/60 transition-colors"
                                            />
                                        </div>

                                        <div className="bg-red-950/20 border border-[rgba(153,27,27,0.35)] rounded-lg px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] font-sans text-neutral-300">
                                            <Icon name="warning" className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                            <span>
                                                For security compliance, your private key will be revealed only once immediately after clicking Generate Token.
                                            </span>
                                        </div>

                                        <div className="pt-4 border-t border-[rgba(153,27,27,0.2)] flex items-center justify-end gap-3">
                                            <motion.button
                                                whileTap={{ scale: 0.96 }}
                                                type="button"
                                                onClick={handleCloseCreateModal}
                                                className="px-4 py-2 border border-[rgba(153,27,27,0.3)] rounded-lg bg-red-950/20 hover:bg-red-950/40 font-sans font-bold text-[12px] text-white transition-colors cursor-pointer"
                                            >
                                                Cancel
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.96 }}
                                                type="submit"
                                                disabled={createMutation.isPending || apisList.length === 0}
                                                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.35)] rounded-lg font-sans font-bold text-[12px] transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                                            >
                                                {createMutation.isPending && <Icon name="autorenew" className="w-3.5 h-3.5 animate-spin" />}
                                                Generate Token
                                            </motion.button>
                                        </div>
                                    </motion.form>
                                ) : (
                                    <motion.div
                                        key="token-generated"
                                        initial={{ opacity: 0, x: 14 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <GeneratedKeyView
                                            rawKey={generatedKeyDetails.rawKey}
                                            keyName={generatedKeyDetails.key?.name || newKeyName}
                                            routeName={apisList.find((api) => api.id === selectedApiId)?.name}
                                            onClose={handleCloseCreateModal}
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
