import { useState, useEffect } from 'react';
import { Button } from '../../components/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { useLanguage } from '../../context/LanguageContext';
import { Play, DollarSign, Clock, Users, ShieldCheck, History, TrendingUp, AlertCircle, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../lib/api';

export function ShiftManagement() {
    const { t, direction } = useLanguage();
    const [floatAmount, setFloatAmount] = useState('0.00');
    const [isShiftActive, setIsShiftActive] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const shift = await api.shifts.current();
                if (shift) {
                    setIsShiftActive(true);
                    setFloatAmount(shift.opening_cash.toString());
                }
            } catch (e) {
                // Not active yet
            } finally {
                setLoading(false);
            }
        };
        checkStatus();
    }, []);

    const handleStartShift = async () => {
        try {
            await api.shifts.start({ opening_cash: parseFloat(floatAmount) });
            setIsShiftActive(true);
            toast.success('Shift Protocol Initialized.');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to initialize shift');
        }
    };

    const handleEndShift = async () => {
        try {
            await api.shifts.end({ closing_cash: parseFloat(floatAmount) }); // For demo using floatAmount as closing
            setIsShiftActive(false);
            toast.success('Shift Cycle Terminated.');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to terminate shift');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Clock className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className={`space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right' : 'text-left'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[10px] font-black uppercase tracking-widest">
                            Node Operations
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white font-geist-mono">
                        {t('shift.title') || 'SHIFT MANAGEMENT'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('shift.control') || 'TERMINAL CYCLE'}</span>
                    </h1>
                </div>

                <div className="px-8 h-20 bg-white/5 border border-white/10 rounded-3xl flex items-center gap-10">
                    <div className="text-center">
                        <div className="text-[8px] font-black text-neutral-600 uppercase tracking-widest mb-1">Status</div>
                        <div className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isShiftActive ? 'text-emerald-500' : 'text-red-500'}`}>
                            <div className={`w-2 h-2 rounded-full ${isShiftActive ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`} />
                            {isShiftActive ? 'ACTIVE CYCLE' : 'NODE INACTIVE'}
                        </div>
                    </div>
                    <div className="w-px h-10 bg-white/10" />
                    <div className="text-center">
                        <div className="text-[8px] font-black text-neutral-600 uppercase tracking-widest mb-1">Terminal</div>
                        <div className="text-[10px] font-black text-white uppercase tracking-widest">POS-TRM-04</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Float Management */}
                <div className="lg:col-span-1 space-y-8">
                    <Card variant="obsidian" className="overflow-hidden relative border-primary/20 bg-primary/5">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
                        <CardHeader className="p-10 pb-0 flex flex-col items-center">
                            <div className="w-20 h-20 bg-black rounded-[2.5rem] border border-primary/20 flex items-center justify-center text-primary mb-6 shadow-2xl">
                                <DollarSign className="w-10 h-10" />
                            </div>
                            <CardTitle className="text-xl font-black text-white uppercase tracking-widest font-geist-mono italic text-center">Initial Float Protocol</CardTitle>
                            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mt-3 text-center">Set opening liquidity node</p>
                        </CardHeader>
                        <CardContent className="p-10">
                            <div className="space-y-6">
                                <div className="relative group">
                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-primary font-black text-2xl group-focus-within:scale-125 transition-transform font-geist-mono italic">$</div>
                                    <input
                                        type="number"
                                        value={floatAmount}
                                        onChange={(e) => setFloatAmount(e.target.value)}
                                        className="w-full h-24 pl-14 pr-8 bg-black border border-white/5 rounded-3xl text-4xl font-black text-white focus:border-primary/50 outline-none transition-all font-geist-mono italic text-right tabular-nums"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    {['50.00', '100.00', '250.00', '500.00'].map(amount => (
                                        <button
                                            key={amount}
                                            onClick={() => setFloatAmount(amount)}
                                            className="h-14 bg-white/5 border border-white/5 rounded-2xl text-[10px] font-black text-neutral-400 hover:bg-white/10 hover:text-white transition-all uppercase tracking-widest font-geist-mono"
                                        >
                                            ${amount}
                                        </button>
                                    ))}
                                </div>
                                <Button
                                    variant="primary"
                                    className="w-full h-20 rounded-3xl shadow-2xl shadow-primary/20 font-black uppercase tracking-[0.2em] text-sm gap-4 group"
                                    onClick={isShiftActive ? handleEndShift : handleStartShift}
                                >
                                    {isShiftActive ? (
                                        <>
                                            <LogOut className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
                                            Terminate Cycle
                                        </>
                                    ) : (
                                        <>
                                            <Play className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                            Initialize Terminal
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card variant="obsidian" className="p-8 border-emerald-500/20 bg-emerald-500/5">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20 shrink-0">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-xs font-black text-white uppercase tracking-widest mb-1 italic">Identity Verified</h4>
                                <p className="text-[10px] font-bold text-neutral-500 leading-relaxed italic uppercase">Current Node: Super Administrator</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Cycle Statistics & History */}
                <div className="lg:col-span-2 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <Card variant="obsidian" className="p-10 group overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-primary border border-white/10">
                                    <History className="w-6 h-6" />
                                </div>
                                <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest italic">Temporal Overview</h3>
                            </div>
                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">Last Cycle Closed</span>
                                    <span className="text-lg font-black text-white font-geist-mono uppercase italic">Yesterday 23:42</span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">Cycle Duration</span>
                                    <span className="text-lg font-black text-white font-geist-mono uppercase italic">08H 14M</span>
                                </div>
                            </div>
                        </Card>
                        <Card variant="obsidian" className="p-10 group overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-purple-500 border border-white/10">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest italic">Resource Yield</h3>
                            </div>
                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">Expected Revenue</span>
                                    <span className="text-lg font-black text-primary font-geist-mono uppercase italic">$4,124.92</span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">Discrepancy Level</span>
                                    <span className="text-lg font-black text-emerald-500 font-geist-mono uppercase italic">0.00%</span>
                                </div>
                            </div>
                        </Card>
                    </div>

                    <Card variant="obsidian" className="overflow-hidden border-white/5">
                        <CardHeader className="p-10 border-b border-white/5 bg-white/5 flex items-center justify-between">
                            <CardTitle className="text-xl font-black text-white uppercase tracking-widest font-geist-mono italic">Operational Registry</CardTitle>
                            <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-primary gap-2 h-fit p-0 hover:bg-transparent uppercase">
                                <AlertCircle className="w-3.5 h-3.5" /> Incident Log
                            </Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className={`w-full ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                                    <thead>
                                        <tr className="bg-white/5 border-b border-white/5">
                                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">Node Identifier</th>
                                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">Temporal Stamp</th>
                                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 text-center">Protocol Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {[1, 2, 3].map((entry) => (
                                            <tr key={entry} className="hover:bg-white/[0.02] transition-colors">
                                                <td className="px-10 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-neutral-500">
                                                            <Users className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <div className="font-black text-sm text-white uppercase italic">Administrator</div>
                                                            <div className="text-[9px] font-black text-neutral-600 uppercase tracking-widest">ID: {842 + entry}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6">
                                                    <div className="font-black text-sm text-white font-geist-mono">13 APR 2026 | 09:4{entry}</div>
                                                </td>
                                                <td className="px-10 py-6">
                                                    <div className="flex justify-center">
                                                        <div className="px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-500 text-[9px] font-black uppercase tracking-widest">
                                                            SYNCHRONIZED
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
