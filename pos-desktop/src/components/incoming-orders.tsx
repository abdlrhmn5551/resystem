import { useState, useEffect } from 'react';
import { apiServices } from '../services/api';
import { Badge } from './badge';
import { Button } from './button';
import { Check, X, Clock, Search } from 'lucide-react';
import { toast } from 'sonner';
import { echo } from '../services/echo';

export function IncomingOrders({ onUpdate }: { onUpdate?: () => void }) {
    const [orders, setOrders] = useState<any[]>([]);
    const [tab, setTab] = useState<'pending' | 'active' | 'completed'>('pending');
    const [_loading, setLoading] = useState(false);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await apiServices.orders.getAll();
            setOrders(data);
        } catch (e) {
            console.error('Failed to fetch orders', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        
        // Let's get the restaurantId from some global state or env, but for now we'll assume it's available or we can just fetch it from the user's profile.
        // Assuming we have a restaurant_id in local storage or similar:
        const userStr = localStorage.getItem('pos_user') || localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : {};
        const restaurantId = user.restaurant_id || '1';
        
        const channel = echo.private(`restaurant.${restaurantId}`);
        
        channel.listen('OrderCreated', (e: any) => {
                setOrders(prev => {
                    if (prev.find(o => o.id === e.order.id)) return prev;
                    toast.success('New Incoming Order!');
                    return [e.order, ...prev];
                });
            })
            .listen('OrderAccepted', (e: any) => {
                setOrders(prev => prev.map(o => o.id === e.order.id ? e.order : o));
                if (onUpdate) onUpdate();
            })
            .listen('OrderRejected', (e: any) => {
                setOrders(prev => prev.filter(o => o.id !== e.order.id));
                if (onUpdate) onUpdate();
            })
            .listen('OrderStatusUpdated', (e: any) => {
                setOrders(prev => {
                    const exists = prev.find(o => o.id === e.order.id);
                    if (exists) {
                        return prev.map(o => o.id === e.order.id ? e.order : o);
                    }
                    return [e.order, ...prev];
                });
                if (onUpdate) onUpdate();
            });

        return () => {
            channel.stopListening('OrderCreated');
            channel.stopListening('OrderAccepted');
            channel.stopListening('OrderRejected');
            echo.leave(`restaurant.${restaurantId}`);
        };
    }, []);

    const handleAction = async (id: string, action: 'accept' | 'reject') => {
        try {
            if (action === 'accept') {
                await apiServices.orders.accept(id);
                toast.success('Order accepted');
                const order = orders.find(o => o.id === id);
                if (order) {
                    import('../services/printHandler').then(({ printTickets }) => {
                        printTickets(order, 'both');
                    });
                }
            } else {
                await apiServices.orders.reject(id);
                toast.success('Order rejected');
            }
            fetchOrders();
            if (onUpdate) onUpdate();
        } catch (e) {
            toast.error(`Failed to ${action} order`);
        }
    };

    const filteredOrders = orders.filter(o => {
        if (tab === 'pending') return ['pending'].includes(o.status);
        if (tab === 'active') return ['accepted', 'preparing', 'ready'].includes(o.status);
        if (tab === 'completed') return ['delivered', 'completed', 'served'].includes(o.status);
        return true;
    });

    return (
        <div className="flex flex-col h-full">
            <div className="flex bg-black/40 p-1 rounded-xl mx-4 mt-4 border border-white/5">
                <button
                    onClick={() => setTab('pending')}
                    className={`flex-1 py-2 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'pending' ? 'bg-primary text-black shadow-lg' : 'text-neutral-500 hover:text-white'}`}
                >
                    Pending
                </button>
                <button
                    onClick={() => setTab('active')}
                    className={`flex-1 py-2 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'active' ? 'bg-blue-500 text-white shadow-lg' : 'text-neutral-500 hover:text-white'}`}
                >
                    Active
                </button>
                <button
                    onClick={() => setTab('completed')}
                    className={`flex-1 py-2 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'completed' ? 'bg-emerald-500 text-white shadow-lg' : 'text-neutral-500 hover:text-white'}`}
                >
                    Completed
                </button>
            </div>
            
            {filteredOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center opacity-40 mt-10">
                    <div className="w-24 h-24 glass rounded-full flex items-center justify-center mb-6 shadow-inner border-white/5">
                        <Clock className="w-10 h-10 text-white/50" />
                    </div>
                    <p className="text-xl font-black uppercase tracking-tight text-white drop-shadow-md">No {tab} orders</p>
                </div>
            ) : (
                <div className="flex-1 space-y-4 p-4 overflow-y-auto no-scrollbar">
                    {filteredOrders.map(order => (
                        <div key={order.id} className="relative glass border-white/5 rounded-[2rem] p-5 flex flex-col gap-4 shadow-[0_10px_30px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-300 hover:border-primary/30">
                            <div className={`absolute inset-x-0 top-0 h-1 ${tab === 'pending' ? 'bg-gradient-to-r from-warning to-yellow-400' : tab === 'active' ? 'bg-gradient-to-r from-blue-500 to-cyan-400' : 'bg-gradient-to-r from-emerald-500 to-success'}`} />
                            
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-black text-xl text-white drop-shadow-sm">{order.order_number}</h4>
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{new Date(order.created_at).toLocaleTimeString()}</p>
                                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1">
                                        Source: {order.source_type === 'table_qr' ? 'Table QR' : 'POS Cashier'}
                                        {order.table_number && ` | Table: ${order.table_number}`}
                                    </p>
                                </div>
                                <Badge variant="primary" className={`font-black uppercase border-none text-white ${tab === 'pending' ? 'bg-warning shadow-[0_0_15px_rgba(251,191,36,0.3)] animate-pulse text-black' : tab === 'active' ? 'bg-blue-500' : 'bg-emerald-500'}`}>{order.status}</Badge>
                            </div>
                            
                            <div className="text-sm space-y-2 bg-black/40 p-4 rounded-[1.5rem] shadow-inner border border-white/5">
                                {order.items?.map((item: any) => (
                                    <div key={item.id} className="flex flex-col text-white/80 border-b border-white/5 pb-2 mb-2 last:border-0 last:pb-0 last:mb-0">
                                        <div className="flex justify-between items-center">
                                            <span className="font-medium"><span className="font-black text-primary mr-2">{item.quantity}x</span> {item.product?.name}</span>
                                            <span className="font-black">${item.total}</span>
                                        </div>
                                        {((item.product_options && item.product_options.length > 0) || (item.product?.ingredients && item.product.ingredients.length > 0)) && (
                                            <div className="pl-6 mt-1 flex flex-col gap-1">
                                                {item.product?.ingredients?.map((ing: any, idx: number) => (
                                                    <span key={`ing-${idx}`} className="text-[10px] text-primary uppercase tracking-widest font-black flex items-center gap-1.5">
                                                        <span className="w-1 h-1 rounded-full bg-primary" /> {ing.name}
                                                    </span>
                                                ))}
                                                {item.product_options?.map((opt: any, idx: number) => (
                                                    <span key={`opt-${idx}`} className="text-[10px] text-white/50 uppercase tracking-widest font-bold">
                                                        + {opt.name}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        {item.notes && (
                                            <div className="pl-6 mt-1 flex items-center gap-1.5 text-[10px] text-primary uppercase tracking-widest font-black italic">
                                                <Search className="w-3 h-3" /> {item.notes}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-center pt-2">
                                <span className="font-black text-2xl text-white drop-shadow-md">${order.total_price}</span>
                                <div className="flex gap-3">
                                    {tab === 'pending' && (
                                        <>
                                            <Button size="sm" variant="outline" className="h-10 px-3 rounded-xl glass border-red-500/20 text-red-400 hover:text-red-300 hover:bg-red-500/10 font-bold uppercase tracking-widest text-[10px]" onClick={() => handleAction(order.id, 'reject')}>
                                                <X className="w-4 h-4 mr-1" /> Reject
                                            </Button>
                                            <Button size="sm" variant="primary" className="h-10 px-4 rounded-xl bg-gradient-to-r from-success to-emerald-400 text-white border-none shadow-[0_5px_15px_rgba(16,185,129,0.4)] font-black uppercase tracking-widest hover:scale-105 transition-transform text-[10px]" onClick={() => handleAction(order.id, 'accept')}>
                                                <Check className="w-4 h-4 mr-1" /> Accept
                                            </Button>
                                        </>
                                    )}
                                    {tab === 'active' && (
                                        <Button size="sm" variant="primary" className="h-10 px-4 rounded-xl bg-blue-500 text-white border-none shadow-[0_5px_15px_rgba(59,130,246,0.4)] font-black uppercase tracking-widest hover:scale-105 transition-transform text-[10px]" onClick={() => {
                                            apiServices.orders.status(order.id, order.status === 'accepted' ? 'preparing' : order.status === 'preparing' ? 'ready' : 'delivered').then(() => {
                                                toast.success('Status updated');
                                                fetchOrders();
                                            });
                                        }}>
                                            <Check className="w-4 h-4 mr-1" /> Mark {order.status === 'accepted' ? 'Preparing' : order.status === 'preparing' ? 'Ready' : 'Delivered'}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
