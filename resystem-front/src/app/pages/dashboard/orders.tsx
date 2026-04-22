import { Card, CardContent } from '../../components/card';
import { Badge } from '../../components/badge';
import { Button } from '../../components/button';
import { Search, Filter, Eye, Printer, ShoppingBag, Calendar, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../lib/api';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export function Orders() {
  const { t, direction } = useLanguage();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await api.orders.getAll();
      setOrders(data);
    } catch (error) {
      toast.error('Failed to synchronize order queue');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.orders.updateStatus(id, newStatus);
      toast.success(`Order Protocol updated: ${newStatus.toUpperCase()}`);
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const filteredOrders = orders.filter(o =>
    o.id.toString().includes(searchQuery) ||
    o.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'preparing': return 'warning';
      case 'ready': return 'primary';
      case 'cancelled': return 'danger';
      default: return 'neutral';
    }
  };

  return (
    <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />
            </div>
            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
              Order Management
            </div>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
            {t('orders.title') || 'ORDERS'} <br />
            <span className="bg-image-purple bg-clip-text text-transparent italic">{t('orders.history') || 'REAL-TIME QUEUE'}</span>
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 lg:gap-4 w-full xl:w-auto">
          <Button variant="ghost" size="lg" className="h-14 lg:h-16 px-6 lg:px-8 rounded-xl lg:rounded-2xl border border-white/5 font-black uppercase tracking-widest text-[10px] w-full sm:w-auto flex italic hover:bg-white/5">
            <Calendar className={`w-4 h-4 lg:w-5 lg:h-5 ${direction === 'rtl' ? 'ml-3' : 'mr-3'} text-neutral-600`} />
            Download Archive
          </Button>
          <Button variant="primary" size="lg" className="h-14 lg:h-16 px-8 lg:px-10 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 italic w-full sm:w-auto">
            <Printer className="w-4 h-4 lg:w-5 lg:h-5" />
            Print Invoices
          </Button>
        </div>
      </div>

      {/* Stats Quick Look */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
        {[
          { label: 'Active Queue', value: '12', color: 'text-primary' },
          { label: 'Avg Latency', value: '18 min', color: 'text-[#B347FF]' },
          { label: 'Yield 24H', value: '$1,234', color: 'text-emerald-500' }
        ].map((stat, i) => (
          <Card key={i} variant="obsidian" className="border-white/5 bg-white/[0.02] flex flex-col justify-center h-20 lg:h-24 px-6">
            <div className={`flex items-center justify-between ${direction === 'rtl' ? 'flex-row-reverse' : 'flex-row'}`}>
              <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">{stat.label}</span>
              <span className={`text-xl lg:text-2xl font-black ${stat.color} italic tabular-nums font-geist-mono leading-none`}>{stat.value}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6">
        <div className="flex-1 relative w-full group">
          <Search className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-5 h-5 lg:w-6 lg:h-6 text-neutral-800 group-focus-within:text-primary transition-colors`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, Client or Table..."
            className={`w-full h-14 lg:h-18 ${direction === 'rtl' ? 'pr-14 lg:pr-18 pl-8' : 'pl-14 lg:pl-18 pr-8'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl text-sm lg:text-lg font-bold text-white focus:border-primary/30 transition-all outline-none placeholder:text-neutral-800 italic`}
          />
        </div>
        <Button variant="ghost" className="h-14 lg:h-18 px-10 rounded-xl lg:rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 font-black uppercase tracking-widest text-[10px] w-full lg:w-auto italic text-neutral-400">
          <Filter className={`w-4 h-4 lg:w-5 lg:h-5 ${direction === 'rtl' ? 'ml-3' : 'mr-3'}`} />
          Protocol Filters
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <ShoppingBag className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <AnimatePresence>
          <Card variant="obsidian" className="overflow-hidden border-white/5 bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]">
            <CardContent className="p-0">
              <div className="overflow-x-auto no-scrollbar">
                <table className={`w-full ${direction === 'rtl' ? 'text-right' : 'text-left'} min-w-[900px]`}>
                  <thead className="bg-white/5">
                    <tr>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">{t('dash.order_id')}</th>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">{t('dash.customer')}</th>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Table / Node</th>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Financials</th>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic text-center">Protocol Status</th>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Temporal Data</th>
                      <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredOrders.map((order, i) => (
                      <motion.tr
                        key={order.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="hover:bg-white/[0.02] transition-colors group"
                      >
                        <td className="py-6 px-8">
                          <div className="flex flex-col">
                            <span className="text-xs lg:text-sm font-black text-white font-geist-mono italic tracking-tighter">#{order.id.toString().slice(0, 8)}</span>
                            <span className="text-[8px] font-bold text-neutral-600 uppercase tracking-widest mt-1">Transaction Ref</span>
                          </div>
                        </td>
                        <td className="py-6 px-8">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs font-black text-primary border border-white/10 italic">
                              {(order.customer_name || 'G').charAt(0)}
                            </div>
                            <span className="text-xs lg:text-sm font-bold text-neutral-400 group-hover:text-white transition-colors capitalize">{order.customer_name || 'Guest User'}</span>
                          </div>
                        </td>
                        <td className="py-6 px-8">
                          <span className="text-xs lg:text-sm font-black text-white font-geist-mono italic tracking-tighter tabular-nums">{order.items_count || order.items?.length || 0} UNITS</span>
                        </td>
                        <td className="py-6 px-8">
                          <span className="text-sm lg:text-lg font-black text-white font-geist-mono italic tracking-tighter tabular-nums text-primary">${order.total_price}</span>
                        </td>
                        <td className="py-6 px-8">
                          <Badge variant={getStatusVariant(order.status)} className="px-3 py-1 text-[8px] lg:text-[9px] font-black uppercase tracking-widest border-none">
                            {order.status}
                          </Badge>
                        </td>
                        <td className="py-6 px-8">
                          <div className="flex flex-col">
                            <span className="text-[10px] lg:text-xs font-bold text-neutral-400 font-geist-mono italic">
                              {format(new Date(order.created_at), 'yyyy-MM-dd')}
                            </span>
                            <span className="text-[8px] font-black text-neutral-600 uppercase tracking-widest mt-1">
                              {format(new Date(order.created_at), 'HH:mm')}
                            </span>
                          </div>
                        </td>
                        <td className="py-6 px-8">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            <span className="text-[10px] lg:text-xs font-bold text-white font-geist-mono italic">{order.table?.name || 'Table ' + (order.table_id || 'N/A')}</span>
                          </div>
                        </td>
                        <td className="py-6 px-8">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                              className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-bold text-neutral-400 outline-none focus:border-primary/50"
                            >
                              <option value="pending">PENDING</option>
                              <option value="preparing">PREPARING</option>
                              <option value="ready">READY</option>
                              <option value="served">SERVED</option>
                              <option value="completed">COMPLETED</option>
                              <option value="cancelled">CANCELLED</option>
                            </select>
                            <Button variant="ghost" size="icon" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 hover:bg-primary/20 hover:text-primary transition-all">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </AnimatePresence>
      )}
    </div>
  );
}
