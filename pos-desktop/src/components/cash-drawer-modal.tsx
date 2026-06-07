import { useState, useEffect } from 'react';
import { apiServices } from '../services/api';
import { Modal, ModalFooter } from './modal';
import { Button } from './button';
import { Input } from './input';
import { toast } from 'sonner';

interface CashDrawerModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: 'status' | 'withdraw';
}

export function CashDrawerModal({ isOpen, onClose, mode }: CashDrawerModalProps) {
    const [status, setStatus] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    
    // Withdraw form
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        if (isOpen) {
            loadStatus();
        }
    }, [isOpen]);

    const loadStatus = async () => {
        try {
            setLoading(true);
            const data = await apiServices.cashDrawer.status();
            setStatus(data);
        } catch (e) {
            toast.error('Failed to load drawer status');
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await apiServices.cashDrawer.withdraw({ amount: parseFloat(amount), reason });
            toast.success('Cash withdrawn successfully');
            setAmount('');
            setReason('');
            onClose();
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Failed to withdraw cash');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={mode === 'status' ? 'Drawer Status' : 'Withdraw Cash'}>
            {loading ? (
                <div className="py-8 text-center text-white/50 font-bold uppercase tracking-widest animate-pulse">Loading...</div>
            ) : !status?.drawer ? (
                <div className="py-8 text-center text-white/50 font-bold uppercase tracking-widest">No active cash drawer found.</div>
            ) : mode === 'status' ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="glass p-5 rounded-2xl border border-white/5 shadow-inner hover:border-primary/30 transition-colors group">
                            <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-1 group-hover:text-white/60">Current Balance</p>
                            <p className="text-4xl font-black text-primary drop-shadow-md">${Number(status.drawer.current_balance).toFixed(2)}</p>
                        </div>
                        <div className="glass p-5 rounded-2xl border border-white/5 shadow-inner">
                            <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-1">Total Sales</p>
                            <p className="text-4xl font-black text-white drop-shadow-md">${Number(status.total_sales).toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="glass p-5 rounded-2xl border border-white/5 shadow-inner flex justify-between items-center">
                        <p className="text-xs font-black text-white/60 uppercase tracking-widest">Total Withdrawals</p>
                        <p className="text-2xl font-black text-red-400 drop-shadow-md">${Number(status.withdrawals).toFixed(2)}</p>
                    </div>
                    <ModalFooter>
                        <Button variant="outline" className="h-12 px-6 rounded-xl glass border-white/10 text-white hover:bg-white/10" onClick={onClose}>Close</Button>
                    </ModalFooter>
                </div>
            ) : (
                <form onSubmit={handleWithdraw} className="space-y-4">
                    <div>
                        <label className="block text-[10px] text-white/60 font-black uppercase tracking-widest mb-2">Amount ($)</label>
                        <Input 
                            type="number" 
                            min="0.01" 
                            step="0.01" 
                            required 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            className="text-2xl font-black h-16 glass border-white/10 rounded-2xl text-white placeholder:text-white/20 focus:border-primary focus:ring-primary/20"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] text-white/60 font-black uppercase tracking-widest mb-2">Reason</label>
                        <Input 
                            required 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="e.g. Supplier payment"
                            className="h-14 glass border-white/10 rounded-xl text-white placeholder:text-white/20 focus:border-primary focus:ring-primary/20"
                        />
                    </div>
                    <p className="text-xs text-white/40 font-bold">Current drawer balance: <span className="text-primary">${Number(status.drawer.current_balance).toFixed(2)}</span></p>
                    <ModalFooter>
                        <Button type="button" variant="outline" className="h-12 px-6 rounded-xl glass border-white/10 text-white hover:bg-white/10" onClick={onClose}>Cancel</Button>
                        <Button type="submit" variant="primary" className="h-12 px-8 rounded-xl bg-gradient-to-r from-primary to-accent text-white border-none shadow-[0_5px_15px_rgba(255,122,0,0.4)] font-black uppercase tracking-widest hover:scale-105 transition-transform" disabled={!amount || !reason}>Withdraw</Button>
                    </ModalFooter>
                </form>
            )}
        </Modal>
    );
}
