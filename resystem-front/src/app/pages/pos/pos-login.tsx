import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete, Lock, User, RefreshCcw, Smartphone } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../lib/api';

export function POSLogin() {
    const [pin, setPin] = useState('');
    const [status, setStatus] = useState<'idle' | 'checking' | 'error'>('idle');

    const handleDigit = (digit: string) => {
        if (pin.length < 4) {
            setPin(prev => prev + digit);
        }
    };

    const handleDelete = () => {
        setPin(prev => prev.slice(0, -1));
    };

    const handleClear = () => {
        setPin('');
    };

    useEffect(() => {
        if (pin.length === 4) {
            handleLogin();
        }
    }, [pin]);

    const handleLogin = async () => {
        setStatus('checking');
        try {
            await api.auth.posLogin(pin);
            toast.success('Access Granted. Opening Terminal Node.');
            // On success, the API client already stores the token
            setTimeout(() => {
                window.location.href = '/pos/terminal';
            }, 800);
        } catch (error: any) {
            setStatus('error');
            const message = error.response?.data?.message || 'Invalid PIN Access Denied.';
            toast.error(message);
            setTimeout(() => {
                setPin('');
                setStatus('idle');
            }, 1000);
        }
    };

    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

    return (
        <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center p-6 sm:p-10 relative overflow-hidden selection:bg-primary/30">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none" />
            </div>

            <div className="w-full max-w-md relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                    {/* Brand Section */}
                    <div className="text-center mb-12">
                        <div className="flex justify-center mb-6">
                            <motion.div
                                whileHover={{ rotate: 180 }}
                                transition={{ duration: 0.6 }}
                                className="w-20 h-20 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-center text-primary shadow-2xl shadow-primary/10 relative group overflow-hidden"
                            >
                                <Lock className="w-10 h-10 relative z-10" />
                                <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity" />
                            </motion.div>
                        </div>
                        <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase font-geist-mono mb-2">
                            RE<span className="text-primary italic">SYSTEM</span> <span className="text-neutral-700 not-italic font-black">POS</span>
                        </h1>
                        <div className="flex items-center justify-center gap-2">
                            <div className="h-px w-8 bg-neutral-800" />
                            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.4em]">Node Access Protocol</p>
                            <div className="h-px w-8 bg-neutral-800" />
                        </div>
                    </div>

                    <Card variant="obsidian" className={`border-white/5 p-10 overflow-hidden relative ${status === 'error' ? 'animate-shake border-red-500/50' : ''}`}>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                        <CardContent className="p-0">
                            {/* PIN Display */}
                            <div className="flex justify-center gap-4 mb-12">
                                {[0, 1, 2, 3].map((i) => (
                                    <motion.div
                                        key={i}
                                        animate={{
                                            scale: pin.length === i ? 1.1 : 1,
                                            borderColor: pin.length > i ? '#FF7A00' : 'rgba(255,255,255,0.1)',
                                            backgroundColor: pin.length > i ? 'rgba(255,122,0,0.1)' : 'transparent'
                                        }}
                                        className="w-14 h-18 rounded-2xl border-2 flex items-center justify-center text-2xl font-black transition-all"
                                    >
                                        <AnimatePresence>
                                            {pin.length > i && (
                                                <motion.div
                                                    initial={{ scale: 0, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    exit={{ scale: 0, opacity: 0 }}
                                                    className="w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_#FF7A00]"
                                                />
                                            )}
                                        </AnimatePresence>
                                        {status === 'checking' && pin.length === 4 && (
                                            <RefreshCcw className="w-6 h-6 text-primary animate-spin" />
                                        )}
                                    </motion.div>
                                ))}
                            </div>

                            {/* Keypad */}
                            <div className="grid grid-cols-3 gap-4">
                                {digits.map((digit) => (
                                    <button
                                        key={digit}
                                        onClick={() => handleDigit(digit)}
                                        disabled={status === 'checking'}
                                        className="h-18 rounded-[1.5rem] bg-white/5 border border-white/5 text-2xl font-black text-white hover:bg-white/10 hover:border-white/20 active:scale-95 transition-all outline-none font-geist-mono italic"
                                    >
                                        {digit}
                                    </button>
                                ))}
                                <button
                                    onClick={handleClear}
                                    disabled={status === 'checking'}
                                    className="h-18 rounded-[1.5rem] bg-white/5 border border-white/5 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all text-neutral-500 hover:text-white"
                                >
                                    <Smartphone className="w-6 h-6" />
                                </button>
                                <button
                                    onClick={() => handleDigit('0')}
                                    disabled={status === 'checking'}
                                    className="h-18 rounded-[1.5rem] bg-white/5 border border-white/5 text-2xl font-black text-white hover:bg-white/10 hover:border-white/20 active:scale-95 transition-all outline-none font-geist-mono italic"
                                >
                                    0
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={status === 'checking'}
                                    className="h-18 rounded-[1.5rem] bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary hover:text-black active:scale-95 transition-all shadow-lg shadow-primary/5"
                                >
                                    <Delete className="w-7 h-7" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Footer Info */}
                    <div className="mt-10 flex items-center justify-between text-neutral-600 px-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Terminal Connected</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <User className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Identity Required</span>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Corner Decorative Elements */}
            <div className="absolute bottom-10 left-10 text-[8px] font-black text-neutral-800 uppercase tracking-[0.5em] vertical-text">SECURE ACCESS NODE v4.0</div>
            <div className="absolute top-10 right-10 flex gap-4">
                <div className="w-1 h-32 bg-gradient-to-b from-primary/20 to-transparent" />
                <div className="w-1 h-24 bg-gradient-to-b from-purple-500/20 to-transparent" />
            </div>
        </div>
    );
}
