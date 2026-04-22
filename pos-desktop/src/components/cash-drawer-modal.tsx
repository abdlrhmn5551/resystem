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
                <div className="py-8 text-center text-muted-foreground">Loading...</div>
            ) : !status?.drawer ? (
                <div className="py-8 text-center text-muted-foreground">No active cash drawer found.</div>
            ) : mode === 'status' ? (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-secondary/30 p-4 rounded-xl border border-border">
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Current Balance</p>
                            <p className="text-3xl font-black text-primary">${status.drawer.current_balance}</p>
                        </div>
                        <div className="bg-secondary/30 p-4 rounded-xl border border-border">
                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total Sales</p>
                            <p className="text-3xl font-black text-foreground">${status.total_sales}</p>
                        </div>
                    </div>
                    <div className="bg-secondary/30 p-4 rounded-xl border border-border flex justify-between items-center">
                        <p className="text-sm font-bold text-muted-foreground">Total Withdrawals</p>
                        <p className="text-xl font-black text-destructive">${status.withdrawals}</p>
                    </div>
                    <ModalFooter>
                        <Button variant="outline" onClick={onClose}>Close</Button>
                    </ModalFooter>
                </div>
            ) : (
                <form onSubmit={handleWithdraw} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold mb-1">Amount ($)</label>
                        <Input 
                            type="number" 
                            min="0.01" 
                            step="0.01" 
                            required 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            className="text-lg"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1">Reason</label>
                        <Input 
                            required 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="e.g. Supplier payment"
                        />
                    </div>
                    <p className="text-xs text-muted-foreground">Current drawer balance: ${status.drawer.current_balance}</p>
                    <ModalFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" variant="primary" disabled={!amount || !reason}>Withdraw</Button>
                    </ModalFooter>
                </form>
            )}
        </Modal>
    );
}
