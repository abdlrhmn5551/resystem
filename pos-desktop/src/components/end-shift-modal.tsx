import { useState, useEffect } from 'react';
import { Button } from './button';
import { X, Calculator, AlertTriangle, CheckCircle2, LogOut } from 'lucide-react';
import { apiServices } from '../services/api';
import { toast } from 'sonner';

interface EndShiftModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function EndShiftModal({ isOpen, onClose }: EndShiftModalProps) {
    const [stats, setStats] = useState<any>(null);
    const [actualCash, setActualCash] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            fetchStats();
        }
    }, [isOpen]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const data = await apiServices.shifts.current();
            setStats(data);
        } catch (error) {
            toast.error('Failed to load shift stats');
        } finally {
            setLoading(false);
        }
    };

    const handleEndShift = async () => {
        if (!actualCash) {
            toast.error('Please enter the actual cash in drawer');
            return;
        }

        setIsSubmitting(true);
        try {
            await apiServices.shifts.end({ closing_cash: parseFloat(actualCash) });
            toast.success('Shift ended successfully');
            
            // Logout and redirect
            localStorage.removeItem('pos_token');
            localStorage.removeItem('pos_user');
            window.location.href = '/login';
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to end shift');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const expected = stats?.stats?.expected_cash || 0;
    const actual = parseFloat(actualCash) || 0;
    const difference = actual - expected;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-lg glass border-white/5 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in duration-300">
                <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/5">
                    <div>
                        <h2 className="text-2xl font-black text-white drop-shadow-md">End Shift Session</h2>
                        <p className="text-xs font-bold text-white/40 uppercase tracking-widest mt-1">Reconciliation Protocol</p>
                    </div>
                    <Button variant="ghost" size="sm" className="w-10 h-10 rounded-xl glass hover:bg-white/10" onClick={onClose}>
                        <X className="w-5 h-5 text-white" />
                    </Button>
                </div>

                <div className="p-8 space-y-6">
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="glass-panel p-4 rounded-2xl border-white/5">
                                    <p className="text-[10px] font-black text-white/40 uppercase mb-1">Cash Sales</p>
                                    <p className="text-xl font-black text-white">${Number(stats?.stats?.cash_sales).toFixed(2)}</p>
                                </div>
                                <div className="glass-panel p-4 rounded-2xl border-white/5">
                                    <p className="text-[10px] font-black text-white/40 uppercase mb-1">Withdrawals</p>
                                    <p className="text-xl font-black text-red-400">-${Number(stats?.stats?.withdrawals).toFixed(2)}</p>
                                </div>
                            </div>

                            <div className="glass bg-white/5 p-6 rounded-[2rem] border-white/10 space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-white/60">Expected in Drawer:</span>
                                    <span className="text-2xl font-black text-white">${Number(expected).toFixed(2)}</span>
                                </div>
                                
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Actual Cash Counted</label>
                                    <div className="relative">
                                        <Calculator className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
                                        <input
                                            type="number"
                                            value={actualCash}
                                            onChange={(e) => setActualCash(e.target.value)}
                                            placeholder="Enter total cash in drawer..."
                                            className="w-full h-14 glass-panel bg-black/40 rounded-xl pl-12 pr-4 text-white font-black text-lg focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                <div className={`p-4 rounded-xl flex items-center justify-between border ${difference === 0 ? 'bg-success/10 border-success/20 text-success' : difference < 0 ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-primary/10 border-primary/20 text-primary'}`}>
                                    <div className="flex items-center gap-3">
                                        {difference === 0 ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                                        <span className="font-bold text-sm uppercase">{difference === 0 ? 'Balanced' : difference < 0 ? 'Shortage' : 'Surplus'}</span>
                                    </div>
                                    <span className="font-black text-lg">${Number(Math.abs(difference)).toFixed(2)}</span>
                                </div>
                            </div>

                            <Button
                                onClick={handleEndShift}
                                disabled={isSubmitting}
                                className="w-full h-16 rounded-[1.5rem] bg-gradient-to-r from-red-600 to-red-500 text-white font-black uppercase tracking-widest shadow-[0_10px_20px_rgba(220,38,38,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 border-none"
                            >
                                {isSubmitting ? (
                                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <LogOut className="w-5 h-5" />
                                        Complete Shift Handover
                                    </>
                                )}
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
