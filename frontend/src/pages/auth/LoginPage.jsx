import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { authService } from '../../services/api';
import { useAuthStore } from '../../state/authStore';
import Icon from '../../ui/Icon';
import { EASE_OUT_EXPO, SPRING_POP, shakeXAnimation } from '../../ui/motionTokens';

export default function LoginPage() {
    const navigate = useNavigate();
    const setAuth = useAuthStore(state => state.setAuth);
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    const loginMutation = useMutation({
        mutationFn: (credentials) => authService.login(credentials),
        onSuccess: (data) => {
            if (data.success && data.data?.token) {
                setAuth(data.data.token, data.data.user);
                toast.success('Welcome back to FlowOps HQ!');
                navigate('/dashboard');
            } else {
                toast.error('Unexpected response format.');
            }
        },
        onError: (error) => {
            toast.error(error.message || 'Invalid email or password.');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email || !password) return toast.error('All fields are required.');
        loginMutation.mutate({ email, password });
    };

    return (
        <div
            className="min-h-screen text-white flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 selection:bg-[#CBFF2E] selection:text-black font-sans py-2 relative overflow-hidden"
            style={{
                background: 'linear-gradient(to right, #060507 35%, #2a0808 100%)'
            }}
        >
            {/* Ambient Red Glow drifting smoothly via GPU */}
            <div className="absolute top-1/2 right-[-5%] -translate-y-1/2 w-[900px] h-[900px] bg-red-900/15 rounded-full blur-[140px] pointer-events-none animate-orb-drift" />

            <div className="max-w-[380px] w-full flex flex-col items-center relative z-10">

                {/* Official FlowOps Logo */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="flex items-center justify-center mb-1.5 relative group cursor-pointer select-none"
                >
                    <div className="absolute -inset-1.5 bg-gradient-to-r from-red-600/20 via-[#CBFF2E]/15 to-red-600/20 rounded-lg blur-md opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
                    <img
                        src="/Logo only.png?v=2"
                        alt="FlowOps Logo"
                        className="relative h-10 w-auto object-contain rounded-lg"
                    />
                </motion.div>

                <motion.h2
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: 0.06, ease: EASE_OUT_EXPO }}
                    className="text-center text-[19px] font-extrabold tracking-tight text-white font-sans mb-0"
                >
                    Sign-in to FlowOps HQ
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: 0.1, ease: EASE_OUT_EXPO }}
                    className="text-center text-[11.5px] text-neutral-500 font-sans mb-3"
                >
                    Welcome back.
                </motion.p>

                {/* Main Auth Card (Enhanced Glassmorphism) */}
                <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.985 }}
                    animate={
                        loginMutation.isError
                            ? { opacity: 1, y: 0, scale: 1, ...shakeXAnimation }
                            : { opacity: 1, y: 0, scale: 1 }
                    }
                    transition={{ duration: 0.34, delay: 0.08, ease: EASE_OUT_EXPO }}
                    className={`w-full bg-[#0a0a0a]/45 backdrop-blur-2xl border rounded-xl p-6 shadow-[0_8px_40px_rgb(0,0,0,0.8)] relative ring-1 ring-white/5 mt-2 transition-colors ${
                        loginMutation.isError ? 'border-red-500/60' : 'border-white/10'
                    }`}
                >
                    {/* Inner highlight line at the top */}
                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-red-500/35 to-transparent" />

                    {/* SSO / Social Logins */}
                    <div className="space-y-2.5">
                        <motion.button
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            className="w-full flex items-center justify-center gap-2.5 px-3 py-2 bg-[#111] hover:bg-[#1A1A1A] border border-white/5 hover:border-white/15 rounded-lg text-[13px] font-bold text-neutral-300 hover:text-white transition-colors duration-200 cursor-pointer"
                        >
                            <Icon name="key" className="w-4 h-4 text-neutral-400" />
                            Single sign-on (SSO)
                        </motion.button>
                        <motion.button
                            whileHover={{ y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            className="w-full flex items-center justify-center gap-2.5 px-3 py-2 bg-[#111] hover:bg-[#1A1A1A] border border-white/5 hover:border-white/15 rounded-lg text-[13px] font-bold text-neutral-300 hover:text-white transition-colors duration-200 cursor-pointer"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24">
                                <path fill="#EA4335" d="M12 5.04c1.88 0 3.57.65 4.9 1.92l3.66-3.66C18.34 1.25 15.42 0 12 0 7.37 0 3.39 2.67 1.48 6.57l4.28 3.32C6.78 6.94 9.17 5.04 12 5.04z" />
                                <path fill="#4285F4" d="M23.48 12.27c0-.82-.07-1.6-.2-2.37H12v4.51h6.43c-.28 1.48-1.12 2.73-2.38 3.58l3.69 2.87c2.16-1.99 3.74-4.92 3.74-8.59z" />
                                <path fill="#FBBC05" d="M5.76 14.1c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.48 6.2C.54 8.08 0 10.18 0 12.4s.54 4.32 1.48 6.2l4.28-3.3c-.24-.7-.38-1.48-.38-2.2z" />
                                <path fill="#34A853" d="M12 24c3.24 0 5.97-1.07 7.96-2.91l-3.69-2.87c-1.02.68-2.33 1.09-3.95 1.09-2.83 0-5.22-1.9-6.08-4.47l-4.28 3.3C3.39 21.33 7.37 24 12 24z" />
                            </svg>
                            Sign in with Google
                        </motion.button>
                    </div>

                    {/* Divider Separator */}
                    <motion.div
                        initial={{ scaleX: 0.7, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 0.28, delay: 0.14 }}
                        className="relative flex py-3 items-center"
                    >
                        <div className="flex-grow border-t border-white/5" />
                        <span className="flex-shrink mx-3 text-[11px] font-bold text-neutral-600 tracking-wider uppercase font-mono select-none">— or —</span>
                        <div className="flex-grow border-t border-white/5" />
                    </motion.div>

                    {/* Credentials Input Form */}
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="email" className="block text-[11px] font-bold text-neutral-400 font-mono tracking-wider uppercase mb-1.5">
                                Work Email
                            </label>
                            <div className="relative rounded-lg shadow-sm group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Icon name="mail" className="h-4 w-4 text-neutral-500 group-focus-within:text-[#CBFF2E] group-focus-within:scale-105 transition-all" />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    className="block w-full rounded-lg border border-white/10 bg-[#111] pl-9 pr-3 py-2.5 text-white placeholder-white/20 focus:border-[#CBFF2E]/60 focus:outline-none focus:ring-1 focus:ring-[#CBFF2E]/30 text-[14px] font-sans transition-colors disabled:opacity-50"
                                    placeholder="Enter Your Email"
                                    disabled={loginMutation.isPending}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-[11px] font-bold text-neutral-400 font-mono tracking-wider uppercase mb-1.5">
                                Password
                            </label>
                            <div className="relative rounded-lg shadow-sm group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Icon name="lock" className="h-4 w-4 text-neutral-500 group-focus-within:text-[#CBFF2E] group-focus-within:scale-105 transition-all" />
                                </div>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                    className="block w-full rounded-lg border border-white/10 bg-[#111] pl-9 pr-10 py-2.5 text-white placeholder-white/20 focus:border-[#CBFF2E]/60 focus:outline-none focus:ring-1 focus:ring-[#CBFF2E]/30 text-[14px] font-sans transition-colors disabled:opacity-50"
                                    placeholder="Enter Your Password"
                                    disabled={loginMutation.isPending}
                                />
                                <motion.button
                                    whileTap={{ scale: 0.88 }}
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-500 hover:text-white transition-colors cursor-pointer"
                                >
                                    <AnimatePresence mode="wait" initial={false}>
                                        <motion.span
                                            key={showPassword ? 'off' : 'on'}
                                            initial={{ scale: 0.7, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0.7, opacity: 0 }}
                                            transition={{ duration: 0.14 }}
                                            className="inline-flex"
                                        >
                                            <Icon name={showPassword ? "visibility_off" : "visibility"} className="h-4 w-4" />
                                        </motion.span>
                                    </AnimatePresence>
                                </motion.button>
                            </div>
                        </div>

                        {/* Remember me and forgot password options */}
                        <div className="flex items-center justify-between text-[12px] pt-1">
                            <label className="flex items-center text-neutral-400 hover:text-white cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="sr-only"
                                />
                                <span
                                    className={`mr-2 h-4 w-4 rounded border flex items-center justify-center transition-colors ${
                                        rememberMe ? 'bg-[#CBFF2E] border-[#CBFF2E]' : 'bg-[#111] border-white/15'
                                    }`}
                                >
                                    {rememberMe && (
                                        <svg className="w-2.5 h-2.5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                            <motion.polyline
                                                points="20 6 9 17 4 12"
                                                initial={{ pathLength: 0 }}
                                                animate={{ pathLength: 1 }}
                                                transition={SPRING_POP}
                                            />
                                        </svg>
                                    )}
                                </span>
                                Remember me
                            </label>
                            <a href="#" className="relative font-bold text-white group py-0.5">
                                Forgot password?
                                <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-px bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150" />
                            </a>
                        </div>

                        {/* Submission Trigger */}
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loginMutation.isPending}
                            className="group flex w-full justify-center items-center gap-1.5 rounded-lg bg-white hover:bg-neutral-200 py-2.5 px-4 text-[14px] font-bold text-black shadow-sm focus:outline-none transition-colors disabled:bg-neutral-600 disabled:text-white cursor-pointer mt-5"
                        >
                            {loginMutation.isPending ? (
                                <>
                                    <Icon name="autorenew" className="w-4 h-4 animate-spin" />
                                    <span>Authenticating...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign in with email</span>
                                    <Icon name="chevron_right" className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
                                </>
                            )}
                        </motion.button>
                    </form>
                </motion.div>

                {/* Alternate Action Prompt */}
                <p className="mt-3 text-center text-[12.5px] text-neutral-500 font-sans">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="relative font-bold text-white group inline-block">
                        Sign up
                        <span className="pointer-events-none absolute left-0 right-0 bottom-0 h-px bg-[#CBFF2E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150" />
                    </Link>
                </p>
            </div>
        </div>
    );
}
