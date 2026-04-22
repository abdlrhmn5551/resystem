import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Button } from '../../components/button';
import { TrendingUp, Download, Calendar, DollarSign, ShoppingCart, Users, ArrowUpRight, Activity, PieChart as PieIcon, BarChart3, Clock, RefreshCcw } from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../lib/api';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export function Reports() {
    const { t, direction } = useLanguage();

    const [summary, setSummary] = useState<any>(null);
    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const [summaryData, topData] = await Promise.all([
                    api.reports.getSummary(),
                    api.reports.getTopProducts()
                ]);
                setSummary(summaryData);
                setTopProducts(topData);
            } catch (error) {
                toast.error('Failed to synchronize intelligence hub');
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    const data = summary?.revenueTrend || [
        { name: 'Mon', revenue: 0, orders: 0 },
        { name: 'Tue', revenue: 0, orders: 0 },
        { name: 'Wed', revenue: 0, orders: 0 },
        { name: 'Thu', revenue: 0, orders: 0 },
        { name: 'Fri', revenue: 0, orders: 0 },
        { name: 'Sat', revenue: 0, orders: 0 },
        { name: 'Sun', revenue: 0, orders: 0 },
    ];

    const categorySales = topProducts.map(tp => ({
        name: tp.product?.name || 'Unknown',
        value: Number(tp.total_sold)
    })) || [];

    const COLORS = ['#FF7A00', '#B347FF', '#6A00FF', '#27272A', '#18181B'];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <RefreshCcw className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <Activity className="w-5 h-5 lg:w-6 lg:h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                            Intelligence Hub
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
                        {t('reports.title') || 'SYSTEM ANALYTICS'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('reports.management') || 'PERFORMANCE ARCHIVE'}</span>
                    </h1>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 w-full xl:w-auto">
                    <Button variant="ghost" className="h-14 lg:h-16 px-6 lg:px-8 rounded-xl lg:rounded-2xl bg-white/5 border border-white/10 font-black uppercase tracking-widest text-[9px] lg:text-[10px] gap-3 hover:bg-white/10 transition-all justify-center sm:justify-start">
                        <Calendar className="w-4 h-4 text-primary" />
                        {t('reports.last_30_days') || 'TEMPORAL RANGE (30D)'}
                    </Button>
                    <Button variant="primary" className="h-14 lg:h-16 px-8 lg:px-10 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 justify-center sm:justify-start">
                        <Download className="w-5 h-5" />
                        {t('reports.export') || 'REPLICATE DATA'}
                    </Button>
                </div>
            </div>

            {/* Stats Summary Grid */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8`}>
                {[
                    { label: t('reports.total_sales') || 'GROSS REVENUE', value: `$${summary?.totalSales?.toLocaleString() || '0'}`, inc: '+12.5%', icon: DollarSign, color: 'primary' },
                    { label: t('reports.total_orders') || 'TRANSACTIONS', value: summary?.totalOrders || '0', inc: '+8.2%', icon: ShoppingCart, color: 'purple' },
                    { label: t('reports.avg_order_value') || 'AVG NODE YIELD', value: `$${summary?.avgOrderValue || '0'}`, inc: '+4.1%', icon: TrendingUp, color: 'emerald' },
                    { label: t('reports.active_customers') || 'ACTIVE ENTRIES', value: summary?.activeCustomers || '0', inc: '+2.4%', icon: Users, color: 'white' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                    >
                        <Card variant="obsidian" className="group relative overflow-hidden h-32 lg:h-40 flex flex-col justify-center px-6 lg:px-8 hover:border-primary/20 transition-all border-white/5 bg-white/[0.02]">
                            <stat.icon className={`absolute top-1/2 -translate-y-1/2 ${direction === 'rtl' ? 'left-6' : 'right-6'} w-16 lg:w-24 h-16 lg:h-24 text-white/5 group-hover:text-primary/5 transition-colors`} />

                            <div className="relative z-10 text-start">
                                <p className="text-[8px] lg:text-[10px] font-black text-neutral-500 mb-2 lg:mb-3 uppercase tracking-[0.2em]">{stat.label}</p>
                                <div className="flex items-baseline gap-3 lg:gap-4">
                                    <h3 className="text-3xl lg:text-4xl font-black text-white font-geist-mono italic tracking-tighter tabular-nums leading-none">{stat.value}</h3>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 lg:py-1 bg-emerald-500/10 rounded-full text-[8px] lg:text-[10px] font-black text-emerald-500 border border-emerald-500/10">
                                        <ArrowUpRight className="w-2.5 h-2.5 lg:w-3 h-3" /> {stat.inc}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Main Charts Region */}
            <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10`}>
                {/* Revenue Growth Area Chart */}
                <Card variant="obsidian" className={`lg:col-span-2 overflow-hidden border-white/5 bg-white/[0.02]`}>
                    <CardHeader className={`p-6 lg:p-10 border-b border-white/5 bg-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
                        <div className="text-start">
                            <div className="flex items-center gap-3 mb-2 uppercase font-black text-[8px] lg:text-[10px] tracking-widest text-primary italic">
                                <BarChart3 className="w-3.5 h-3.5" />
                                Revenue Trajectory
                            </div>
                            <CardTitle className="text-xl lg:text-2xl font-black text-white uppercase tracking-tight font-geist-mono italic leading-none">{t('reports.revenue_growth') || 'SYSTEM YIELD'}</CardTitle>
                        </div>
                        <div className="px-4 lg:px-6 py-2 lg:py-3 bg-primary/10 border border-primary/20 rounded-xl lg:rounded-2xl text-[8px] lg:text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-3 self-end sm:self-auto">
                            <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-primary animate-pulse" />
                            Live Synthesis
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 lg:p-10">
                        <div className={`h-[250px] md:h-[350px] lg:h-[400px] w-full ${direction === 'rtl' ? 'scale-x-[-1]' : ''}`}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#FF7A00" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#FF7A00" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 900, fontFamily: 'Geist Mono' }}
                                        tickMargin={15}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 900, fontFamily: 'Geist Mono' }}
                                        tickMargin={15}
                                        width={40}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '20px',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            backgroundColor: '#18181B',
                                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                                            padding: '20px'
                                        }}
                                        labelStyle={{ fontWeight: 900, color: '#fff', textTransform: 'uppercase', marginBottom: '8px', fontSize: '9px', letterSpacing: '0.1em' }}
                                        itemStyle={{ fontWeight: 900, fontSize: '13px', fontStyle: 'italic', fontFamily: 'Geist Mono' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#FF7A00"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorRev)"
                                        animationDuration={2000}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Categories Pie Chart */}
                <Card variant="obsidian" className={`overflow-hidden border-white/5 bg-white/[0.02]`}>
                    <CardHeader className="p-6 lg:p-10 border-b border-white/5 bg-white/5">
                        <div className="text-start">
                            <div className="flex items-center gap-3 mb-2 uppercase font-black text-[8px] lg:text-[10px] tracking-widest text-[#B347FF] italic">
                                <PieIcon className="w-3.5 h-3.5" />
                                Category Distribution
                            </div>
                            <CardTitle className="text-xl lg:text-2xl font-black text-white uppercase tracking-tight font-geist-mono italic leading-none">{t('reports.sales_category') || 'DOMAIN MIX'}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 lg:p-10">
                        <div className="h-[250px] lg:h-[300px] w-full flex items-center justify-center relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categorySales}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="transparent"
                                        cornerRadius={10}
                                        animationDuration={1500}
                                    >
                                        {categorySales.map((_entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#18181B', padding: '12px' }}
                                        itemStyle={{ fontWeight: 900, fontSize: '10px', color: '#fff' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-3xl lg:text-5xl font-black text-white font-geist-mono leading-none italic tracking-tighter">100%</span>
                                <span className="text-[7px] lg:text-[8px] font-black text-neutral-600 uppercase tracking-[0.2em] mt-2">Coverage</span>
                            </div>
                        </div>

                        <div className="space-y-3 mt-8">
                            {categorySales.map((item, i) => (
                                <div key={i} className={`flex items-center justify-between group`}>
                                    <div className={`flex items-center gap-3`}>
                                        <div className="w-3.5 h-3.5 rounded-lg shadow-[0_4px_10px_rgba(0,0,0,0.3)] transition-transform group-hover:scale-125" style={{ backgroundColor: COLORS[i] }} />
                                        <span className="font-black text-[9px] lg:text-xs uppercase tracking-widest text-neutral-400 group-hover:text-white transition-colors">{item.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-base lg:text-lg text-white font-geist-mono italic tracking-tighter group-hover:text-primary transition-colors">{item.value}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Volume Analysis Bar Chart */}
            <Card variant="obsidian" className="overflow-hidden border-white/5 bg-white/[0.02]">
                <CardHeader className={`p-6 lg:p-10 border-b border-white/5 bg-white/5 flex flex-col sm:flex-row items-center justify-between gap-6`}>
                    <div className="text-start self-start">
                        <div className="flex items-center gap-3 mb-2 uppercase font-black text-[8px] lg:text-[10px] tracking-widest text-emerald-500 italic">
                            <Activity className="w-3.5 h-3.5" />
                            Operational Load
                        </div>
                        <CardTitle className="text-xl lg:text-2xl font-black text-white uppercase tracking-tight font-geist-mono italic leading-none">{t('reports.order_volume') || 'CYCLE DENSITY'}</CardTitle>
                    </div>
                    <div className="px-5 lg:px-8 h-12 lg:h-14 bg-white/5 border border-white/10 rounded-xl lg:rounded-2xl flex items-center gap-4 self-end sm:self-auto">
                        <Clock className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-neutral-600" />
                        <span className="text-[8px] lg:text-[10px] font-black text-neutral-500 uppercase tracking-[0.1em] lg:tracking-[0.2em]">Peak Protocol Buffer Active</span>
                    </div>
                </CardHeader>
                <CardContent className="p-4 lg:p-10">
                    <div className={`h-[250px] md:h-[350px] lg:h-[400px] w-full ${direction === 'rtl' ? 'scale-x-[-1]' : ''}`}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 900, fontFamily: 'Geist Mono' }}
                                    tickMargin={15}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 900, fontFamily: 'Geist Mono' }}
                                    tickMargin={15}
                                    width={40}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                                    contentStyle={{ borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#18181B', padding: '20px' }}
                                    labelStyle={{ fontWeight: 900, color: '#fff', textTransform: 'uppercase', marginBottom: '8px', fontSize: '9px' }}
                                    itemStyle={{ fontWeight: 900, fontSize: '13px', fontStyle: 'italic', fontFamily: 'Geist Mono' }}
                                />
                                <Bar dataKey="orders" radius={[8, 8, 0, 0]} maxBarSize={50} animationDuration={2000}>
                                    {data.map((_entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#B347FF' : '#6A00FF'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}


