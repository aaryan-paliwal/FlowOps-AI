import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthStore } from '../state/authStore';
import { useOrgStore } from '../state/orgStore';
import Icon from './Icon';
import toast from 'react-hot-toast';
import {
    SPRING_MODAL,
    SPRING_POP,
    SPRING_SNAPPY,
    modalBackdropVariant,
    modalDialogVariant,
    popoverVariant,
} from './motionTokens';

export function Sidebar({ orgSlug }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const [isOrgDropdownOpen, setIsOrgDropdownOpen] = useState(false);
    const [orgSearchQuery, setOrgSearchQuery] = useState('');
    const orgDropdownRef = useRef(null);
    const [isHelpDropdownOpen, setIsHelpDropdownOpen] = useState(false);
    const helpDropdownRef = useRef(null);

    // Invite Modal State
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [inviteRole, setInviteRole] = useState('admin');
    const [inviteEmail, setInviteEmail] = useState('');

    const handleSendInvite = () => {
        if (!inviteEmail) {
            toast.error("Please enter an email address");
            return;
        }
        toast.success(`Invited ${inviteEmail} as ${inviteRole}`);
        setIsInviteModalOpen(false);
        setInviteEmail('');
    };

    // Sidebar collapse state initialized from localStorage
    const [isCollapsed, setIsCollapsed] = useState(() => {
        try {
            const saved = localStorage.getItem('flowops_sidebar_collapsed');
            return saved ? JSON.parse(saved) : false;
        } catch {
            return false;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('flowops_sidebar_collapsed', JSON.stringify(isCollapsed));
        } catch {
            // Ignore localStorage write failures.
        }
    }, [isCollapsed]);

    const { organisations, activeOrgId, addOrganisation, setActiveOrgId } = useOrgStore();

    // Create Org Modal State
    const [isCreateOrgModalOpen, setIsCreateOrgModalOpen] = useState(false);
    const [newOrgName, setNewOrgName] = useState('');
    const [newOrgUseCase, setNewOrgUseCase] = useState('Personal Project');
    const [newOrgEnv, setNewOrgEnv] = useState('Development');

    const handleCreateOrg = () => {
        if (!newOrgName.trim()) {
            toast.error("Please enter a workspace name");
            return;
        }
        const newOrg = {
            id: Date.now(),
            name: newOrgName.trim(),
            useCase: newOrgUseCase,
            environment: newOrgEnv,
        };
        addOrganisation(newOrg);
        toast.success(`Workspace ${newOrg.name} created!`);
        setIsCreateOrgModalOpen(false);
        setNewOrgName('');
        setNewOrgUseCase('Personal Project');
        setNewOrgEnv('Development');
    };

    const activeOrg = organisations.find(o => o.id === activeOrgId) || organisations[0];
    const companyName = activeOrg.name;
    const workspaceInitial = companyName.charAt(0).toUpperCase();

    useEffect(() => {
        function handleClickOutside(event) {
            if (orgDropdownRef.current && !orgDropdownRef.current.contains(event.target)) {
                setIsOrgDropdownOpen(false);
            }
            if (helpDropdownRef.current && !helpDropdownRef.current.contains(event.target)) {
                setIsHelpDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const isActive = (path) => location.pathname === path;

    const filteredOrgs = organisations.filter((o) =>
        !orgSearchQuery.trim() || o.name.toLowerCase().includes(orgSearchQuery.toLowerCase())
    );

    const renderNavLink = (rawTo, iconName, label, disabled = false) => {
        const to = `/ws/${orgSlug || 'workspace'}${rawTo}`;
        const active = isActive(to);

        if (disabled) {
            if (isCollapsed) {
                return (
                    <div key={label} className="group relative flex justify-center py-0.5">
                        <div className="w-8 h-8 flex items-center justify-center rounded-lg text-white/20 cursor-not-allowed">
                            <Icon name={iconName} className="w-[18px] h-[18px]" />
                        </div>
                        <div className="absolute left-full ml-3 px-2 py-1 bg-[#08060a] border border-red-500/20 text-white/60 text-[11px] rounded opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 delay-100 whitespace-nowrap pointer-events-none z-50 shadow-xl">
                            {label} (Coming Soon)
                        </div>
                    </div>
                );
            }
            return (
                <div key={label} className="flex items-center justify-between px-3 py-1.5 text-[12.5px] text-white/30 rounded-lg cursor-not-allowed select-none group">
                    <div className="flex items-center gap-2.5">
                        <Icon name={iconName} className="w-4 h-4 text-white/25" />
                        <span>{label}</span>
                    </div>
                    <span className="text-[9px] font-mono tracking-wider uppercase px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.02] text-white/30 group-hover:border-white/20 transition-colors">
                        Soon
                    </span>
                </div>
            );
        }

        if (isCollapsed) {
            return (
                <div key={to} className="group relative flex justify-center py-0.5">
                    <Link
                        to={to}
                        className={`relative w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 cursor-pointer ${
                            active
                                ? 'text-white font-medium'
                                : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}
                    >
                        {active && (
                            <motion.div
                                layoutId="sidebarActivePill"
                                transition={SPRING_SNAPPY}
                                className="absolute inset-0 rounded-lg bg-gradient-to-r from-red-950/70 to-red-900/35 border border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.25)]"
                            />
                        )}
                        <Icon name={iconName} className={`relative z-10 w-[18px] h-[18px] transition-colors ${active ? 'text-red-400' : ''}`} />
                        {active && (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={SPRING_POP}
                                className="absolute -top-0.5 -right-0.5 z-10 w-2 h-2 rounded-full bg-[#CBFF2E] shadow-[0_0_6px_#CBFF2E] border border-[#060507]"
                            />
                        )}
                    </Link>
                    <div className="absolute left-full ml-3 px-2 py-1 bg-[#08060a] border border-red-500/20 text-white text-[11px] rounded opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 delay-100 whitespace-nowrap pointer-events-none z-50 shadow-xl">
                        {label}
                    </div>
                </div>
            );
        }

        return (
            <Link
                key={to}
                to={to}
                className={`relative flex items-center justify-between px-3 py-1.5 text-[12.5px] rounded-lg transition-colors duration-200 ${
                    active
                        ? 'text-white font-semibold'
                        : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
            >
                {active && (
                    <motion.div
                        layoutId="sidebarActivePill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-red-950/65 via-red-900/25 to-transparent border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.18)]"
                    />
                )}
                <div className="relative z-10 flex items-center gap-2.5">
                    <Icon name={iconName} className={`w-4 h-4 transition-colors ${active ? 'text-red-400' : 'text-white/60'}`} />
                    <span>{label}</span>
                </div>
                {active && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={SPRING_POP}
                        className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#CBFF2E] shadow-[0_0_6px_#CBFF2E] shrink-0"
                    />
                )}
            </Link>
        );
    };

    const renderSectionHeader = (title) => (
        <AnimatePresence mode="wait" initial={false}>
            {isCollapsed ? (
                <motion.hr
                    key={`${title}-hr`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="border-white/5 my-2 mx-1"
                />
            ) : (
                <motion.p
                    key={`${title}-label`}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="text-[10px] text-white/30 font-bold uppercase tracking-wider mt-3 mb-1 px-3 truncate"
                >
                    {title}
                </motion.p>
            )}
        </AnimatePresence>
    );

    return (
        <motion.aside
            initial={false}
            animate={{ width: isCollapsed ? 64 : 240 }}
            transition={SPRING_SNAPPY}
            className="h-screen sticky top-0 z-40 border-r border-[rgba(153,27,27,0.25)] flex flex-col bg-[#060507] shrink-0 font-sans select-none overflow-visible"
        >
            <div className={`flex flex-col h-full gap-2 transition-[padding] duration-200 ${isCollapsed ? 'p-2' : 'p-3'}`}>

                {/* Branding Header with Dropdown Trigger */}
                <div
                    className={`flex relative mb-2.5 ${
                        isCollapsed
                            ? 'flex-col items-center gap-4 py-1.5'
                            : 'flex-row items-center justify-between px-1.5 py-1.5'
                    }`}
                    ref={orgDropdownRef}
                >
                    {isCollapsed ? (
                        <>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={() => setIsCollapsed(false)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 border border-white/5 bg-white/[0.02] transition-colors cursor-pointer"
                                title="Expand sidebar"
                            >
                                <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <path d="M12 3v18" />
                                </svg>
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.06 }}
                                whileTap={{ scale: 0.93 }}
                                onClick={() => setIsOrgDropdownOpen(!isOrgDropdownOpen)}
                                className={`w-9 h-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-red-950/40 to-[#060507] border transition-colors cursor-pointer ${
                                    isOrgDropdownOpen ? 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.35)]' : 'border-red-500/25 shadow-[0_0_14px_rgba(239,68,68,0.2)] hover:border-red-500/40'
                                }`}
                            >
                                <img
                                    src="/Logo only.png?v=2"
                                    alt="FlowOps HQ"
                                    className="h-5 w-auto object-contain rounded drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                                />
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.06 }}
                                whileTap={{ scale: 0.93 }}
                                onClick={() => setIsOrgDropdownOpen(!isOrgDropdownOpen)}
                                className="w-8 h-8 rounded-full bg-red-950/40 border border-red-500/25 hover:border-red-500/50 flex items-center justify-center text-red-400 hover:text-red-300 text-[12.5px] font-bold transition-colors cursor-pointer hover:bg-red-950/60 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                            >
                                {workspaceInitial}
                            </motion.button>
                        </>
                    ) : (
                        <>
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setIsOrgDropdownOpen(!isOrgDropdownOpen)}
                                className="flex items-center gap-2.5 text-left cursor-pointer hover:bg-white/5 px-2 py-1.5 rounded-lg transition-colors duration-200 group min-w-0"
                            >
                                <div className="p-1 rounded-lg bg-gradient-to-br from-red-950/40 to-transparent border border-red-500/20 group-hover:border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.2)] shrink-0 transition-colors">
                                    <img
                                        src="/Logo only.png?v=2"
                                        alt="FlowOps HQ"
                                        className="h-5.5 w-auto object-contain rounded drop-shadow-[0_0_6px_rgba(239,68,68,0.3)]"
                                    />
                                </div>
                                <span className="font-bold text-[14.5px] tracking-tight text-white flex items-center gap-1.5 font-sans truncate">
                                    <span className="truncate">{companyName}</span>
                                    <motion.span
                                        animate={{ rotate: isOrgDropdownOpen ? 180 : 0 }}
                                        transition={SPRING_SNAPPY}
                                        className="inline-flex shrink-0"
                                    >
                                        <Icon name="expand_more" className="w-3.5 h-3.5 text-white/40 group-hover:text-white/60" />
                                    </motion.span>
                                </span>
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={() => setIsCollapsed(true)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 border border-white/5 bg-white/[0.02] transition-colors cursor-pointer shrink-0"
                                title="Collapse sidebar"
                            >
                                <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <path d="M9 3v18" />
                                </svg>
                            </motion.button>
                        </>
                    )}

                    {/* Dropdown Menu (Obsidian Glass + Wine Red Border) */}
                    <AnimatePresence>
                        {isOrgDropdownOpen && (
                            <motion.div
                                variants={popoverVariant}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                className={`absolute w-80 origin-top-left bg-[#08060a]/95 border border-[rgba(153,27,27,0.3)] rounded-xl shadow-[0_16px_50px_rgba(0,0,0,0.85),0_0_20px_rgba(239,68,68,0.1)] backdrop-blur-xl p-2.5 z-50 font-sans ${
                                    isCollapsed ? 'left-16 top-10' : 'left-1.5 top-12'
                                }`}
                            >
                                <div className="space-y-2.5">
                                    {/* Section Header */}
                                    <div className="px-1 pt-0.5 flex items-center justify-between">
                                        <span className="text-[11px] font-bold text-neutral-450 font-sans tracking-wide">Workspaces</span>
                                        <motion.button
                                            whileHover={{ rotate: 90, scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => {
                                                setIsOrgDropdownOpen(false);
                                                setIsCreateOrgModalOpen(true);
                                            }}
                                            className="text-neutral-500 hover:text-white transition-colors cursor-pointer rounded hover:bg-white/5 p-0.5"
                                            title="Create new workspace"
                                        >
                                            <Icon name="add" className="w-3.5 h-3.5" />
                                        </motion.button>
                                    </div>

                                    {/* Search input */}
                                    <div className="relative group">
                                        <Icon name="search" className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500 group-focus-within:text-[#CBFF2E] transition-colors" />
                                        <input
                                            type="text"
                                            placeholder="Search workspaces..."
                                            value={orgSearchQuery}
                                            onChange={(e) => setOrgSearchQuery(e.target.value)}
                                            className="w-full bg-[#0E0E10] border border-white/5 rounded-lg pl-8 pr-3 py-1.5 text-[12px] text-white placeholder-neutral-500 focus:outline-none focus:border-[#CBFF2E]/40 focus:ring-1 focus:ring-[#CBFF2E]/20 font-sans"
                                        />
                                    </div>

                                    {/* Organisation list */}
                                    <div className="space-y-1 max-h-56 overflow-y-auto">
                                        {filteredOrgs.map(org => {
                                            const selectedOrg = activeOrgId === org.id;
                                            return (
                                                <div
                                                    key={org.id}
                                                    onClick={() => {
                                                        setActiveOrgId(org.id);
                                                        setIsOrgDropdownOpen(false);
                                                        toast.success(`Switched to ${org.name}`);
                                                        const currentSubPath = location.pathname.split('/').slice(3).join('/');
                                                        navigate(`/ws/${org.slug || org.id}/${currentSubPath || 'dashboard'}`);
                                                    }}
                                                    className={`relative flex items-center justify-between p-1.5 rounded-lg border cursor-pointer transition-colors ${
                                                        selectedOrg ? 'border-transparent' : 'bg-transparent border-transparent hover:bg-white/[0.03]'
                                                    }`}
                                                >
                                                    {selectedOrg && (
                                                        <motion.div
                                                            layoutId="activeOrgRow"
                                                            transition={SPRING_SNAPPY}
                                                            className="absolute inset-0 rounded-lg bg-white/[0.06] border border-red-500/35"
                                                        />
                                                    )}
                                                    <div className="relative z-10 flex items-center gap-2.5">
                                                        <div className={`w-5.5 h-5.5 rounded-md flex items-center justify-center text-white text-[11px] font-bold ${
                                                            selectedOrg
                                                                ? 'bg-gradient-to-br from-red-600 to-red-900 border border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.4)]'
                                                                : 'bg-neutral-800'
                                                        }`}>
                                                            {org.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className={`text-[13px] truncate max-w-[130px] font-sans ${selectedOrg ? 'font-bold text-white' : 'font-medium text-neutral-300'}`}>
                                                                    {org.name}
                                                                </span>
                                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                                                                    org.environment === 'Production'
                                                                        ? 'bg-[#CBFF2E]/10 text-[#CBFF2E] border-[#CBFF2E]/25'
                                                                        : 'bg-red-950/40 text-red-300 border-red-500/25'
                                                                }`}>
                                                                    {org.environment === 'Production' ? 'PROD' : 'DEV'}
                                                                </span>
                                                            </div>
                                                            <span className="text-[11px] text-neutral-500">{org.useCase}</span>
                                                        </div>
                                                    </div>
                                                    <div className="relative z-10 flex items-center gap-2">
                                                        {selectedOrg && (
                                                            <svg className="w-3.5 h-3.5 text-[#CBFF2E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                <motion.polyline
                                                                    points="20 6 9 17 4 12"
                                                                    initial={{ pathLength: 0 }}
                                                                    animate={{ pathLength: 1 }}
                                                                    transition={{ duration: 0.22 }}
                                                                />
                                                            </svg>
                                                        )}
                                                        <motion.button
                                                            whileHover={{ rotate: 45 }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setIsOrgDropdownOpen(false);
                                                                navigate('/settings');
                                                            }}
                                                            className="text-neutral-500 hover:text-white p-0.5 rounded hover:bg-white/5 transition-colors cursor-pointer"
                                                        >
                                                            <Icon name="settings" className="w-3.5 h-3.5" />
                                                        </motion.button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <hr className="border-white/5 -mx-2.5" />

                                    {/* Settings, Invite */}
                                    <div className="space-y-0.5">
                                        <button
                                            type="button"
                                            onClick={(e) => e.preventDefault()}
                                            className="flex items-center justify-between px-2.5 py-1 text-[13px] text-neutral-500 rounded-lg cursor-not-allowed w-full text-left"
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <Icon name="settings" className="w-4 h-4 text-neutral-500" />
                                                <span className="font-semibold text-neutral-500">Admin Settings</span>
                                            </span>
                                            <span className="text-[9px] font-mono uppercase text-neutral-600">Soon</span>
                                        </button>
                                        <motion.button
                                            whileHover={{ x: 2 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                setIsOrgDropdownOpen(false);
                                                setIsInviteModalOpen(true);
                                            }}
                                            className="flex items-center gap-2.5 px-2.5 py-1 text-[13px] text-neutral-350 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer w-full text-left"
                                        >
                                            <Icon name="person_add" className="w-4 h-4 text-neutral-450" />
                                            <span className="font-semibold text-neutral-300">Invite Member</span>
                                        </motion.button>
                                    </div>

                                    <hr className="border-white/5 -mx-2.5" />

                                    {/* User Profile Info section */}
                                    <div className="flex items-center gap-3 px-2 py-0.5">
                                        <div className="w-7 h-7 rounded-full bg-red-800 flex items-center justify-center text-white font-bold text-[11px] shadow-sm select-none shrink-0 font-sans">
                                            {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                                        </div>
                                        <div className="flex-1 min-w-0 text-left">
                                            <p className="text-[12px] font-bold text-white truncate leading-none mb-1 font-sans">{user?.name || 'Admin User'}</p>
                                            <p className="text-[10px] text-neutral-500 truncate leading-none font-sans">{user?.email || 'admin@flowops.dev'}</p>
                                        </div>
                                    </div>

                                    {/* Logout Item */}
                                    <motion.button
                                        whileHover={{ x: 2 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            setIsOrgDropdownOpen(false);
                                            logout();
                                            navigate('/login');
                                        }}
                                        className="flex items-center gap-2.5 px-2.5 py-1 text-[13px] text-red-500 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer w-full text-left font-sans font-semibold"
                                    >
                                        <Icon name="logout" className="w-4 h-4" />
                                        <span>Logout</span>
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Navigation Scroll Container */}
                <nav className="flex-grow overflow-y-hidden overflow-x-hidden space-y-[2px] pr-1">
                    {renderSectionHeader("Gateway & Control")}
                    {renderNavLink("/ai-gateways", "alt_route", "AI Gateways & Router")}
                    {renderNavLink("/keys", "key", "API Access Keys")}

                    {renderSectionHeader("Observability & FinOps")}
                    {renderNavLink("/analytics", "bar_chart", "Analytics")}
                    {renderNavLink("/logs", "list", "Live Request Logs")}

                    {renderSectionHeader("Developer Resources")}
                    {renderNavLink("/dashboard", "rocket_launch", "Quickstart & SDKs")}
                </nav>

                {/* Footer Controls & User Dropdown */}
                <div className={`mt-auto pt-2 relative ${isCollapsed ? 'space-y-2' : 'space-y-2'}`}>

                    {/* Bottom Controls */}
                    <div ref={helpDropdownRef} className="relative">
                        {isCollapsed ? (
                            <div className="flex flex-col items-center gap-2 pb-1">
                                <div className="group relative flex justify-center">
                                    <motion.button
                                        whileTap={{ scale: 0.92 }}
                                        onClick={() => setIsHelpDropdownOpen(!isHelpDropdownOpen)}
                                        className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer"
                                    >
                                        <Icon name="help" className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                                    </motion.button>
                                    {!isHelpDropdownOpen && (
                                        <div className="absolute left-full ml-3 px-2 py-1 bg-[#18181B] border border-white/10 text-white text-[11px] rounded opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 delay-100 whitespace-nowrap pointer-events-none z-50 shadow-md">
                                            Help &amp; Support
                                        </div>
                                    )}
                                </div>
                                <div className="group relative flex justify-center">
                                    <Link to={`/ws/${orgSlug}/settings`} className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer">
                                        <Icon name="settings" className="w-4.5 h-4.5 group-hover:rotate-45 transition-transform duration-200" />
                                    </Link>
                                    <div className="absolute left-full ml-3 px-2 py-1 bg-[#18181B] border border-white/10 text-white text-[11px] rounded opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 delay-100 whitespace-nowrap pointer-events-none z-50 shadow-md">
                                        Workspace Settings
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between px-1 pb-1">
                                <motion.button
                                    whileHover={{ scale: 1.06 }}
                                    whileTap={{ scale: 0.92 }}
                                    onClick={() => setIsHelpDropdownOpen(!isHelpDropdownOpen)}
                                    className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer"
                                    title="Help & Support"
                                >
                                    <Icon name="help" className="w-4.5 h-4.5" />
                                </motion.button>
                                <Link
                                    to={`/ws/${orgSlug}/settings`}
                                    className="group w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer"
                                    title="Workspace Settings"
                                >
                                    <Icon name="settings" className="w-4.5 h-4.5 group-hover:rotate-45 transition-transform duration-200" />
                                </Link>
                            </div>
                        )}

                        {/* Help Dropdown Menu */}
                        <AnimatePresence>
                            {isHelpDropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.92, y: 6 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.94, y: 4 }}
                                    transition={{ duration: 0.16 }}
                                    className={`absolute bottom-12 ${isCollapsed ? 'left-full ml-2' : 'left-8'} w-48 bg-[#18181B] border border-white/10 rounded-xl shadow-2xl p-1.5 z-50 origin-bottom-left`}
                                >
                                    <Link
                                        to="/docs/introduction"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setIsHelpDropdownOpen(false)}
                                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] text-neutral-300 hover:text-white hover:bg-white/5 hover:translate-x-0.5 transition-all font-sans cursor-pointer group"
                                    >
                                        <Icon name="book" className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
                                        <span>Docs</span>
                                    </Link>
                                    <Link
                                        to={`/ws/${orgSlug || 'workspace'}/contact`}
                                        onClick={() => setIsHelpDropdownOpen(false)}
                                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] text-neutral-300 hover:text-white hover:bg-white/5 hover:translate-x-0.5 transition-all font-sans cursor-pointer group"
                                    >
                                        <Icon name="headphones" className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
                                        <span>Contact Us</span>
                                    </Link>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Invite Modal */}
            <AnimatePresence>
                {isInviteModalOpen && (
                    <motion.div
                        key="invite-backdrop"
                        variants={modalBackdropVariant}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        onClick={() => setIsInviteModalOpen(false)}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            key="invite-dialog"
                            variants={modalDialogVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={SPRING_MODAL}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-[550px] overflow-hidden flex flex-col font-sans relative"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 pb-4">
                                <div>
                                    <h2 className="text-[16px] font-bold text-white mb-1">Add Team Member</h2>
                                    <p className="text-[13px] text-neutral-400">Invite people to collaborate in this Organisation</p>
                                </div>
                                <motion.button
                                    whileHover={{ rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setIsInviteModalOpen(false)}
                                    className="text-neutral-500 hover:text-white transition-colors cursor-pointer p-1"
                                >
                                    <Icon name="close" className="w-5 h-5" />
                                </motion.button>
                            </div>

                            {/* Body */}
                            <div className="p-6 pt-2 space-y-6">
                                <div>
                                    <h3 className="text-[13px] font-semibold text-neutral-300 mb-3">Organisation Role</h3>
                                    <div className="flex gap-4">
                                        {[
                                            { id: 'admin', label: 'Admin', icon: 'shield', desc: 'Full access to manage the organisation' },
                                            { id: 'member', label: 'Member', icon: 'person', desc: 'Access to assigned workspaces only' },
                                        ].map((r) => {
                                            const activeRole = inviteRole === r.id;
                                            return (
                                                <motion.label
                                                    key={r.id}
                                                    whileTap={{ scale: 0.985 }}
                                                    className={`flex-1 flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                                                        activeRole
                                                            ? 'bg-[#CBFF2E]/10 border-[#CBFF2E]/50'
                                                            : 'bg-transparent border-white/10 hover:border-white/20'
                                                    }`}
                                                >
                                                    <div className="mt-0.5 shrink-0">
                                                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                                                            activeRole ? 'border-[#CBFF2E] bg-[#CBFF2E]' : 'border-neutral-500'
                                                        }`}>
                                                            {activeRole && (
                                                                <motion.div
                                                                    initial={{ scale: 0 }}
                                                                    animate={{ scale: 1 }}
                                                                    transition={SPRING_POP}
                                                                    className="w-1.5 h-1.5 bg-black rounded-full"
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-1.5 mb-0.5">
                                                            <Icon name={r.icon} className={`w-4 h-4 ${activeRole ? 'text-[#CBFF2E]' : 'text-neutral-400'}`} />
                                                            <span className="text-[14px] font-bold text-white">{r.label}</span>
                                                        </div>
                                                        <div className="text-[12px] text-neutral-400 leading-tight mt-1">{r.desc}</div>
                                                    </div>
                                                    <input type="radio" className="hidden" name="role" checked={activeRole} onChange={() => setInviteRole(r.id)} />
                                                </motion.label>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-[13px] font-semibold text-neutral-300 mb-3">Invite via email</h3>
                                    <div className="flex gap-3">
                                        <div className="relative flex-1 group">
                                            <Icon name="mail" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 group-focus-within:text-[#CBFF2E] transition-colors" />
                                            <input
                                                type="email"
                                                placeholder="user@example.com"
                                                value={inviteEmail}
                                                onChange={(e) => setInviteEmail(e.target.value)}
                                                className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-[13px] text-white placeholder-neutral-500 focus:outline-none focus:border-[#CBFF2E]/50 focus:ring-1 focus:ring-[#CBFF2E]/50 transition-all"
                                            />
                                        </div>
                                        <motion.button
                                            whileHover={{ y: -1 }}
                                            whileTap={{ scale: 0.97 }}
                                            onClick={handleSendInvite}
                                            className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-2.5 rounded-lg transition-colors text-[13px] shadow-[0_0_15px_rgba(239,68,68,0.35)] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                        >
                                            Send Invite
                                        </motion.button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Create Org Modal */}
            <AnimatePresence>
                {isCreateOrgModalOpen && (
                    <motion.div
                        key="create-org-backdrop"
                        variants={modalBackdropVariant}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        onClick={() => setIsCreateOrgModalOpen(false)}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            key="create-org-dialog"
                            variants={modalDialogVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={SPRING_MODAL}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-[460px] overflow-hidden flex flex-col font-sans relative"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 pb-4">
                                <div>
                                    <h2 className="text-[16px] font-bold text-white mb-1">Create Workspace</h2>
                                    <p className="text-[13px] text-neutral-400">Set up a new workspace for your team</p>
                                </div>
                                <motion.button
                                    whileHover={{ rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setIsCreateOrgModalOpen(false)}
                                    className="text-neutral-500 hover:text-white transition-colors cursor-pointer p-1"
                                >
                                    <Icon name="close" className="w-5 h-5" />
                                </motion.button>
                            </div>

                            {/* Body */}
                            <div className="p-6 pt-2 space-y-6">
                                <div>
                                    <h3 className="text-[13px] font-semibold text-neutral-300 mb-3">Workspace Name</h3>
                                    <div className="relative group">
                                        <Icon name="domain" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 group-focus-within:text-[#CBFF2E] transition-colors" />
                                        <input
                                            type="text"
                                            placeholder="e.g. Acme Corp"
                                            value={newOrgName}
                                            onChange={(e) => setNewOrgName(e.target.value)}
                                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-[13px] text-white placeholder-neutral-500 focus:outline-none focus:border-[#CBFF2E]/50 focus:ring-1 focus:ring-[#CBFF2E]/50 transition-all"
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h3 className="text-[13px] font-semibold text-neutral-300 mb-3">Primary Use Case</h3>
                                        <select
                                            value={newOrgUseCase}
                                            onChange={(e) => setNewOrgUseCase(e.target.value)}
                                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-3 py-2.5 text-[13px] text-white focus:outline-none focus:border-[#CBFF2E]/50 focus:ring-1 focus:ring-[#CBFF2E]/50 appearance-none cursor-pointer"
                                        >
                                            <option value="Personal Project">Personal Project</option>
                                            <option value="Client Agency">Client Agency</option>
                                            <option value="Company Department">Company Department</option>
                                        </select>
                                    </div>
                                    <div>
                                        <h3 className="text-[13px] font-semibold text-neutral-300 mb-3">Environment</h3>
                                        <select
                                            value={newOrgEnv}
                                            onChange={(e) => setNewOrgEnv(e.target.value)}
                                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-3 py-2.5 text-[13px] text-white focus:outline-none focus:border-[#CBFF2E]/50 focus:ring-1 focus:ring-[#CBFF2E]/50 appearance-none cursor-pointer"
                                        >
                                            <option value="Development">Development / Staging</option>
                                            <option value="Production">Production</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <motion.button
                                        whileHover={{ y: -1 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleCreateOrg}
                                        className="w-full bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-2.5 rounded-lg transition-colors text-[13px] shadow-[0_0_15px_rgba(239,68,68,0.35)] cursor-pointer disabled:opacity-50"
                                    >
                                        Create Workspace
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.aside>
    );
}
