import { useState, useEffect } from 'react';
import { Button } from '../../components/button';
import { Badge } from '../../components/badge';
import { Clock, Banknote, CreditCard, User, History, ArrowLeft } from 'lucide-react';
import { apiServices } from '../../services/api';
import { toast } from 'sonner';

export function ShiftHistory({ onBack }: { onBack: () => void }) {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchShiftHistory = async () => {
        try {
            setLoading(true);
            const data = await apiServices.orders.getAll();
            // Filter only completed orders for the current shift (usually shift_id is handled server-side if we use a specific endpoint, but let's assume we show recent orders)
            // Ideally we'd have a specific /api/shifts/current/orders endpoint.
            setOrders(data.filter((o: any) => o.status === 'completed'));
        } catch (error) {
            toast.error('Failed to load shift history');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShiftHistory();
    }, []);

    return (
        <div className="flex-1 flex flex-col h-full bg-[var(--background)]">
            <div className="glass border-b border-white/5 p-8 flex items-center justify-between sticky top-0 z-10 backdrop-blur-3xl">
                <div className="flex items-center gap-6">
                    <Button variant="ghost" onClick={onBack} className="w-12 h-12 rounded-2xl glass hover:bg-white/10">
                        <ArrowLeft className="w-6 h-6 text-white" />
                    </Button>
                    <div>
                        <h2 className="text-3xl font-black text-white drop-shadow-md">Shift Activity</h2>
                        <div className="flex items-center gap-3 text-xs font-bold text-white/40 uppercase tracking-[0.2em] mt-1">
                            <History className="w-3 h-3" />
                            <span>Live Order Journal</span>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="glass px-6 py-3 rounded-2xl border-white/5 flex flex-col items-end">
                        <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Total Shift Value</span>
                        <span className="text-xl font-black text-primary font-mono">${orders.reduce((sum, o) => sum + Number(o.total_price), 0).toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
                {loading ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-50">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        <p className="font-black text-white uppercase tracking-widest text-sm">Synchronizing History...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                        <History className="w-24 h-24 text-white/20 mb-6" />
                        <p className="text-2xl font-black text-white uppercase">No Journal Entries</p>
                        <p className="text-sm font-bold text-white/50">Completed orders will appear here automatically.</p>
                    </div>
                ) : (
                    <div className="max-w-5xl mx-auto space-y-4">
                        {orders.map((order) => (
                            <div key={order.id} className="glass-panel border-white/5 rounded-[2.5rem] p-6 hover:border-primary/20 transition-all duration-500 group overflow-hidden relative">
                                <div className="absolute inset-y-0 left-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform duration-500" />
                                
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 glass rounded-[1.5rem] flex items-center justify-center text-2xl shadow-inner border-white/5">
                                            {order.payment_method === 'card' ? <CreditCard className="w-7 h-7 text-primary" /> : <Banknote className="w-7 h-7 text-emerald-400" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h4 className="font-black text-xl text-white tracking-tight">{order.order_number}</h4>
                                                <Badge variant="secondary" className="bg-white/5 text-white/50 border-none text-[10px] uppercase font-black">{order.type}</Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-[10px] font-bold text-white/30 uppercase tracking-widest">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(order.created_at).toLocaleTimeString()}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <User className="w-3 h-3" />
                                                    {order.user?.name || 'Cashier'}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-primary">
                                                    Source: {order.source_type === 'table_qr' ? 'Table QR' : 'POS Cashier'}
                                                    {order.table_number && ` | Table: ${order.table_number}`}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-sm font-bold text-white/40 uppercase tracking-tighter mb-1">Final Amount</p>
                                        <p className="text-3xl font-black text-white drop-shadow-md font-mono">${Number(order.total_price).toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
