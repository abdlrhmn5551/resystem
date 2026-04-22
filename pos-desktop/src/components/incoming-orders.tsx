import { useState, useEffect } from 'react';
import { apiServices } from '../services/api';
import { Badge } from './badge';
import { Button } from './button';
import { Check, X, Clock } from 'lucide-react';
import { toast } from 'sonner';

export function IncomingOrders({ onUpdate }: { onUpdate?: () => void }) {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await apiServices.orders.getPending();
            setOrders(data);
        } catch (e) {
            console.error('Failed to fetch pending orders', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const handleAction = async (id: string, action: 'accept' | 'reject') => {
        try {
            if (action === 'accept') {
                await apiServices.orders.accept(id);
                toast.success('Order accepted');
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

    if (orders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center opacity-50">
                <Clock className="w-12 h-12 mb-4" />
                <p className="font-bold">No pending orders</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 p-4">
            {orders.map(order => (
                <div key={order.id} className="bg-white border-2 border-[var(--border)] rounded-2xl p-4 shadow-sm flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="font-bold">{order.order_number}</h4>
                            <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleTimeString()}</p>
                        </div>
                        <Badge variant="warning">{order.status}</Badge>
                    </div>
                    
                    <div className="text-sm space-y-1 bg-secondary/30 p-2 rounded-lg">
                        {order.items?.map((item: any) => (
                            <div key={item.id} className="flex justify-between">
                                <span>{item.quantity}x {item.product?.name}</span>
                                <span className="font-bold">${item.total}</span>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-between items-center pt-2">
                        <span className="font-black text-lg">${order.total_price}</span>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => handleAction(order.id, 'reject')}>
                                <X className="w-4 h-4 mr-1" /> Reject
                            </Button>
                            <Button size="sm" variant="primary" onClick={() => handleAction(order.id, 'accept')}>
                                <Check className="w-4 h-4 mr-1" /> Accept
                            </Button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
