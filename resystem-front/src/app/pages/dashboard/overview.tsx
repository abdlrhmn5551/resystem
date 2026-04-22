import { Card, CardContent } from '../../components/card';
import { Badge } from '../../components/badge';
import { DollarSign, ShoppingCart, Users, TrendingUp, ArrowUp, ArrowDown, Activity, Calendar } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { motion } from 'framer-motion';
import { api } from '../../lib/api';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export function DashboardOverview() {
  const { t, direction } = useLanguage();

  const [summary, setSummary] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [summaryData, ordersData] = await Promise.all([
          api.reports.getSummary(),
          api.orders.getAll()
        ]);
        setSummary(summaryData);
        setRecentOrders(ordersData?.[0]?.data || ordersData || []);
      } catch (error) {
        toast.error('Failed to synchronize intelligence feed');
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const stats = [
    {
      title: t('dash.total_revenue') || 'TOTAL REVENUE',
      value: `$${summary?.totalSales?.toLocaleString() || '0'}`,
      change: '+20.1%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-orange-500 to-red-600'
    },
    {
      title: t('dash.orders_count') || 'ORDERS COUNT',
      value: summary?.totalOrders || '0',
      change: '+12.5%',
      trend: 'up',
      icon: ShoppingCart,
      color: 'from-indigo-500 to-purple-600'
    },
    {
      title: t('dash.customers_count') || 'CUSTOMERS COUNT',
      value: summary?.activeCustomers || '0',
      change: '+8.3%',
      trend: 'up',
      icon: Users,
      color: 'from-emerald-500 to-teal-600'
    },
    {
      title: t('dash.avg_order_value') || 'AVG ORDER VALUE',
      value: `$${summary?.avgOrderValue || '0'}`,
      change: '-2.4%',
      trend: 'down',
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-600'
    },
  ];

  const revenueData = summary?.revenueTrend || [
    { name: 'Mon', revenue: 0 },
    { name: 'Tue', revenue: 0 },
    { name: 'Wed', revenue: 0 },
    { name: 'Thu', revenue: 0 },
    { name: 'Fri', revenue: 0 },
    { name: 'Sat', revenue: 0 },
    { name: 'Sun', revenue: 0 },
  ];

  const categoryData = [
    { name: 'Beverages', sales: 4000 },
    { name: 'Main Dishes', sales: 3000 },
    { name: 'Desserts', sales: 2000 },
    { name: 'Appetizers', sales: 2780 },
    { name: 'Sides', sales: 1890 },
  ];

  const DISPLAY_RECENT_ORDERS = recentOrders.slice(0, 5).map(o => ({
    id: `#ORD-${o.id.toString().slice(0, 5)}`,
    customer: o.customer_name || 'Guest User',
    amount: `$${o.total_price}`,
    status: o.status,
    time: format(new Date(o.created_at), 'HH:mm')
  }));

  return (
    <div className={`space-y-8 transition-all duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'} animate-in fade-in duration-700 pb-12`}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[10px] font-black uppercase tracking-widest">
              Real-time Analytics
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">
            {t('dash.title') || 'DASHBOARD'} <br />
            <span className="bg-image-purple bg-clip-text text-transparent italic">{t('dash.welcome_back') || 'OVERVIEW'}</span>
          </h1>
        </div>

        <button className="flex items-center gap-3 px-6 py-4 bg-white/5 border border-white/10 rounded-[1.25rem] text-sm font-black uppercase tracking-widest hover:bg-white/10 transition-all group">
          <Calendar className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
          Last 7 Days
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Activity className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card variant="glass" hover className="overflow-visible group">
                  <CardContent className="p-8">
                    <div className="flex items-center justify-between mb-8">
                      <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center shadow-xl transform transition-transform group-hover:scale-110 group-hover:-rotate-3`}>
                        <stat.icon className="w-7 h-7 text-white" />
                      </div>
                      <div className={`flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-full border ${stat.trend === 'up' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 'text-rose-400 border-rose-500/20 bg-rose-500/5'}`}>
                        {stat.trend === 'up' ? <ArrowUp className="w-3 h-3 stroke-[3px]" /> : <ArrowDown className="w-3 h-3 stroke-[3px]" />}
                        {stat.change}
                      </div>
                    </div>
                    <div className="text-4xl font-black mb-1 tracking-tight tabular-nums">{stat.value}</div>
                    <div className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{stat.title}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3">
              <Card variant="glass" className="h-full">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-10">
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-neutral-400 mb-1">{t('dash.revenue_week')}</h3>
                      <p className="text-2xl font-black text-white italic">WEEKLY PERFORMANCE</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6A00FF" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6A00FF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke="#ffffff20"
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 800 }}
                        axisLine={false}
                        tickLine={false}
                        dy={10}
                      />
                      <YAxis
                        stroke="#ffffff20"
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 800 }}
                        axisLine={false}
                        tickLine={false}
                        dx={-10}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#18181b',
                          border: '1px solid #ffffff10',
                          borderRadius: '16px',
                          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        }}
                        itemStyle={{ color: '#fff', fontSize: 12, fontWeight: 800 }}
                        labelStyle={{ color: '#71717a', marginBottom: '4px', fontSize: 10, fontWeight: 800 }}
                        cursor={{ stroke: '#6A00FF', strokeWidth: 2 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#6A00FF"
                        strokeWidth={4}
                        fillOpacity={1}
                        fill="url(#revenueGradient)"
                        animationDuration={2000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Card variant="glass" className="h-full">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-10">
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-neutral-400 mb-1">{t('dash.sales_category')}</h3>
                      <p className="text-2xl font-black text-white italic">TOP CATEGORIES</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={categoryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        stroke="#ffffff20"
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 800 }}
                        axisLine={false}
                        tickLine={false}
                        width={100}
                      />
                      <Tooltip
                        cursor={{ fill: '#ffffff05' }}
                        contentStyle={{
                          backgroundColor: '#18181b',
                          border: '1px solid #ffffff10',
                          borderRadius: '16px',
                        }}
                      />
                      <Bar dataKey="sales" fill="#FF7A00" radius={[0, 10, 10, 0]} barSize={24} animationDuration={2000} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recent Orders */}
          <Card variant="glass" className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-xl font-black tracking-tighter uppercase italic text-primary">{t('dash.recent_orders')}</h3>
                <button className="text-[10px] font-black uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">View All Orders</button>
              </div>
              <div className="overflow-x-auto">
                <table className={`w-full ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                  <thead className="bg-white/5">
                    <tr>
                      <th className="py-5 px-8 text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{t('dash.order_id')}</th>
                      <th className="py-5 px-8 text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{t('dash.customer')}</th>
                      <th className="py-5 px-8 text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{t('dash.amount')}</th>
                      <th className="py-5 px-8 text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{t('dash.status')}</th>
                      <th className="py-5 px-8 text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{t('dash.time')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {DISPLAY_RECENT_ORDERS.map((order, i) => (
                      <div key={i} className="flex items-center justify-between p-4 border border-white/5 bg-white/[0.02] rounded-2xl group hover:border-primary/20 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-black text-xs italic">
                            {order.customer.charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-white uppercase text-xs italic tracking-tight">{order.customer}</p>
                            <p className="text-[10px] font-black text-neutral-600 font-geist-mono">{order.id} • {order.time}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-white font-geist-mono italic text-sm">{order.amount}</p>
                          <Badge variant={order.status === 'completed' ? 'success' : order.status === 'preparing' ? 'warning' : 'neutral'} className="h-5 px-2 rounded-lg text-[7px] font-black italic">
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
