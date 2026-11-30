import { useEffect, useState } from 'react';
import { useParams, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { useOrgStore } from '../state/orgStore';
import { Sidebar } from './Sidebar';
import { RadarBeacon } from './MotionPrimitives';
import { EASE_OUT_EXPO, EASE_SNAPPY } from './motionTokens';

export default function WorkspaceLayout() {
    const { orgSlug } = useParams();
    const location = useLocation();
    const queryClient = useQueryClient();
    const { organisations, activeOrgId, setActiveOrgId } = useOrgStore();
    const { scrollY } = useScroll();
    const [scrolled, setScrolled] = useState(false);

    const activeOrg = organisations.find(o => o.slug === orgSlug) || organisations.find(o => o.id === activeOrgId);

    useEffect(() => {
        return scrollY.on('change', (latest) => {
            setScrolled(latest > 12);
        });
    }, [scrollY]);

    useEffect(() => {
        // If the slug in the URL is valid, ensure the store is synced
        if (activeOrg && activeOrg.id !== activeOrgId) {
            setActiveOrgId(activeOrg.id);
        }

        // Critical step: Clear React Query cache so data is forcefully refetched for the new workspace
        queryClient.invalidateQueries();
    }, [orgSlug, activeOrg, activeOrgId, setActiveOrgId, queryClient]);

    // If we have an invalid slug (doesn't exist in our orgs), redirect to the primary org
    if (!activeOrg || activeOrg.slug !== orgSlug) {
        const fallbackSlug = activeOrg?.slug || organisations[0]?.slug;
        if (!fallbackSlug) return null;

        const newPath = location.pathname.replace(`/ws/${orgSlug}`, `/ws/${fallbackSlug}`);
        return <Navigate to={newPath} replace />;
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="min-h-screen text-white flex"
        >
            <Sidebar orgSlug={orgSlug} />
            <div className="flex-1 flex flex-col min-h-screen min-w-0">
                {/* Global Workspace Top Bar */}
                <motion.header
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: EASE_SNAPPY }}
                    className="sticky top-0 z-30 h-14 border-b border-[rgba(153,27,27,0.18)] px-8 flex items-center justify-between bg-[#060507]/80 backdrop-blur-xl relative"
                >
                    <div
                        className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-red-500/45 to-transparent transition-opacity duration-200 ${
                            scrolled ? 'opacity-100' : 'opacity-0'
                        }`}
                    />
                    <div className="flex items-center gap-3 min-w-0">
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                                key={activeOrg?.id}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.18, ease: EASE_SNAPPY }}
                                className="text-[13px] font-bold text-white font-sans tracking-tight truncate"
                            >
                                {activeOrg?.name}
                            </motion.span>
                        </AnimatePresence>
                        <motion.span
                            key={activeOrg?.environment || 'Production'}
                            initial={{ scale: 0.94, opacity: 0.7 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-[#CBFF2E]/25 bg-[#CBFF2E]/10 text-[#CBFF2E]"
                        >
                            <RadarBeacon tone="lime" size="sm" />
                            {activeOrg?.environment || 'Production'}
                        </motion.span>
                    </div>
                </motion.header>
                <main className="flex-1 p-8">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={`${activeOrg.id}-${location.pathname}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                        >
                            <Outlet key={activeOrg.id} context={{ orgSlug, activeOrg }} />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </motion.div>
    );
}
