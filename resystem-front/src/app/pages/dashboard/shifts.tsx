import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Clock, User, Building2, AlertTriangle, CheckCircle2, History, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion } from 'framer-motion';

export function Shifts() {
    const { direction } = useLanguage();
    const [shifts, setShifts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await api.shifts.dashboard();
            setShifts(data.data || data); // Handle pagination structure
        } catch (error) {
            toast.error('Failed to load shift reports');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <History className="w-5 h-5 lg:w-6 lg:h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                            Financial Audit
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
                        Shift <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">Architecture</span>
                    </h1>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6">
                <div className="flex-1 relative w-full group">
                    <Search className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-5 h-5 lg:w-6 lg:h-6 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                    <input
                        type="text"
                        placeholder="Search cashier, branch, or shift ID..."
                        className={`w-full h-14 lg:h-18 ${direction === 'rtl' ? 'pr-14 lg:pr-18 pl-8' : 'pl-14 lg:pl-18 pr-8'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl text-sm lg:text-lg font-bold text-white focus:border-primary/30 transition-all outline-none placeholder:text-neutral-800 italic`}
                    />
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 glass-panel animate-pulse rounded-2xl" />
                    ))}
                </div>
            ) : (
                <div className="grid gap-6">
                    {shifts.map((shift, i) => {
                        const diff = parseFloat(shift.difference) || 0;
                        const isBalanced = Math.abs(diff) < 0.01;
                        
                        return (
                            <motion.div
                                key={shift.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Card variant="obsidian" className="group hover:border-white/10 transition-all duration-500 bg-white/[0.02] border-white/5 rounded-[2rem] overflow-hidden">
                                    <CardContent className="p-0">
                                        <div className="flex flex-col lg:flex-row">
                                            {/* Status Indicator */}
                                            <div className={`w-full lg:w-2 ${isBalanced ? 'bg-emerald-500' : diff < 0 ? 'bg-red-500' : 'bg-primary'} h-2 lg:h-auto`} />
                                            
                                            <div className="flex-1 p-6 lg:p-8 flex flex-col lg:flex-row items-center gap-6 lg:gap-10">
                                                {/* Cashier Info */}
                                                <div className="flex items-center gap-5 min-w-[250px]">
                                                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 group-hover:text-primary transition-colors">
                                                        <User className="w-7 h-7" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-black text-xl text-white uppercase tracking-tight italic">{shift.user?.name || 'Unknown Cashier'}</h3>
                                                        <div className="flex items-center gap-2 text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">
                                                            <Building2 className="w-3 h-3" />
                                                            {shift.restaurant?.name || 'Main Branch'}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Timing */}
                                                <div className="flex flex-col gap-1 min-w-[150px]">
                                                    <span className="text-[10px] font-black text-white/20 uppercase tracking-widest italic">Duration</span>
                                                    <div className="flex items-center gap-2 text-white font-bold">
                                                        <Clock className="w-4 h-4 text-primary" />
                                                        <span className="tabular-nums">
                                                            {new Date(shift.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                                                            {shift.end_time ? new Date(shift.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Financials */}
                                                <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-6 w-full">
                                                    <div>
                                                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest block mb-1 italic">Opening</span>
                                                        <span className="text-lg font-black text-white font-mono">${parseFloat(shift.opening_cash).toFixed(2)}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest block mb-1 italic">Sales (Cash)</span>
                                                        <span className="text-lg font-black text-white font-mono">${parseFloat(shift.cash_sales).toFixed(2)}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest block mb-1 italic">Withdrawals</span>
                                                        <span className="text-lg font-black text-red-400 font-mono">-${parseFloat(shift.withdrawals_total).toFixed(2)}</span>
                                                    </div>
                                                    <div className={`p-3 rounded-2xl border ${isBalanced ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                                                        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-1 italic">Reconciliation</span>
                                                        <div className="flex items-center justify-between">
                                                            <span className={`text-lg font-black font-mono ${isBalanced ? 'text-emerald-400' : 'text-red-400'}`}>
                                                                {diff >= 0 ? '+' : ''}{diff.toFixed(2)}
                                                            </span>
                                                            {isBalanced ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
