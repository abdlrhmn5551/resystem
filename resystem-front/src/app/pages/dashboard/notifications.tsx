import { Card } from '../../components/card';
import { Button } from '../../components/button';
import { Bell, Shield, Package, ShoppingCart, UserPlus, Info, Check, Trash2, Settings, Mail, Star, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { toast } from 'sonner';

interface Notification {
    id: string;
    title: string;
    description: string;
    time: string;
    type: 'security' | 'inventory' | 'order' | 'system' | 'user';
    unread: boolean;
}

export function Notifications() {
    const { t, direction } = useLanguage();
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: '1',
            title: 'Security Link Detected',
            description: 'A new administrative node accessed the system from Frankfurt, Germany (IP: 92.14.XXX.XX).',
            time: '2 minutes ago',
            type: 'security',
            unread: true
        },
        {
            id: '2',
            title: 'Critical Inventory Threshold',
            description: '"Pepperoni Slices (Large)" reached L1 depletion level (5% remaining). Automated restock initiated.',
            time: '14 minutes ago',
            type: 'inventory',
            unread: true
        },
        {
            id: '3',
            title: 'High Priority Transaction',
            description: 'Order #POS-9422 processed with total yield exceeding $500. VIP recognition protocol active.',
            time: '45 minutes ago',
            type: 'order',
            unread: false
        },
        {
            id: '4',
            title: 'New Protocol Deployed',
            description: 'System updated to Obsidian Hearth v2.4. All terminal nodes synchronized successfully.',
            time: '2 hours ago',
            type: 'system',
            unread: false
        },
        {
            id: '5',
            title: 'New Node Authorized',
            description: 'Employee "Sarah Connor" added to "Downtown Branch" with Level 2 credentials.',
            time: '5 hours ago',
            type: 'user',
            unread: false
        }
    ]);

    const getTypeStyles = (type: string) => {
        switch (type) {
            case 'security': return { icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
            case 'inventory': return { icon: Package, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
            case 'order': return { icon: ShoppingCart, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' };
            case 'user': return { icon: UserPlus, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20' };
            default: return { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
        }
    };

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
        toast.success('Communication channels cleared');
    };

    const clearAll = () => {
        setNotifications([]);
        toast.info('Neural archive purged');
    };

    return (
        <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <Bell className="w-5 h-5 lg:w-6 lg:h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                            Communication Hub
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
                        {t('notifications.title') || 'SYSTEM FEED'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('notifications.management') || 'NEURAL SYNC'}</span>
                    </h1>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 lg:gap-4 w-full xl:w-auto">
                    <Button variant="ghost" onClick={clearAll} className="h-14 lg:h-16 px-6 lg:px-8 rounded-xl lg:rounded-2xl bg-white/[0.02] border border-white/5 font-black uppercase tracking-widest text-[10px] gap-3 hover:bg-red-500/10 hover:text-red-500 transition-all w-full sm:w-auto italic text-neutral-600">
                        <Trash2 className="w-4 h-4" />
                        Purge All
                    </Button>
                    <Button variant="primary" onClick={markAllRead} className="h-14 lg:h-16 px-8 lg:px-10 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 italic w-full sm:flex-1">
                        <Check className="w-4 h-4 lg:w-5 lg:h-5" />
                        Synchronize
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10">
                {/* Filters */}
                <div className="lg:col-span-1 space-y-4 lg:space-y-6">
                    <div className={`flex items-center gap-2 px-2 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                        <Settings className="w-3 h-3 lg:w-4 lg:h-4 text-neutral-800" />
                        <h3 className="font-black text-[8px] lg:text-[10px] tracking-[0.3em] text-neutral-600 uppercase italic">Frequency Filters</h3>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-3">
                        {['All Nodes', 'Security', 'Inventory', 'Financials'].map((filter, i) => (
                            <button key={filter} className={`w-full p-4 lg:p-5 rounded-xl lg:rounded-2xl text-left flex items-center justify-between border transition-all ${i === 0 ? 'bg-primary text-black border-primary shadow-lg shadow-primary/10' : 'bg-white/[0.02] border-white/5 text-neutral-700 hover:border-white/10 hover:text-white'} ${direction === 'rtl' ? 'flex-row-reverse text-right' : ''}`}>
                                <span className="font-black text-[8px] lg:text-[10px] uppercase tracking-widest italic truncate">{filter}</span>
                                {i === 0 && <div className="w-4 h-4 lg:w-5 lg:h-5 bg-black rounded-lg flex items-center justify-center text-white text-[7px] lg:text-[8px] font-black">{notifications.length}</div>}
                            </button>
                        ))}
                    </div>

                    <Card variant="obsidian" className="p-6 lg:p-8 mt-6 lg:mt-10 border-primary/20 bg-primary/5 rounded-2xl lg:rounded-[2rem] hidden lg:block">
                        <Star className="w-6 h-6 lg:w-8 lg:h-8 text-primary mb-4" />
                        <h4 className="text-[9px] lg:text-[10px] font-black text-white uppercase tracking-widest mb-2 italic">Priority Protocol</h4>
                        <p className="text-[9px] lg:text-[10px] font-bold text-neutral-600 leading-relaxed mb-6 italic">Automated AI categorization is now active. High-risk logs will be flagged with L1 priority.</p>
                        <Button variant="primary" className="w-full h-10 lg:h-12 rounded-xl text-[7px] lg:text-[8px] font-black uppercase tracking-widest italic">Configure AI</Button>
                    </Card>
                </div>

                {/* Notifications List */}
                <div className="lg:col-span-3 space-y-3 lg:space-y-4">
                    <AnimatePresence mode="popLayout">
                        {notifications.length > 0 ? (
                            notifications.map((notif, idx) => {
                                const styles = getTypeStyles(notif.type);
                                return (
                                    <motion.div
                                        key={notif.id}
                                        initial={{ opacity: 0, x: direction === 'rtl' ? -20 : 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.98 }}
                                        transition={{ delay: idx * 0.03 }}
                                    >
                                        <Card variant="obsidian" className={`border-white/5 cursor-pointer hover:border-primary/20 transition-all group overflow-hidden bg-white/[0.02] rounded-2xl lg:rounded-[2rem] ${notif.unread ? 'bg-white/[0.03]' : ''}`}>
                                            <div className={`p-5 lg:p-8 flex gap-4 lg:gap-8 items-start relative ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                {notif.unread && (
                                                    <div className={`absolute top-0 ${direction === 'rtl' ? 'right-0' : 'left-0'} w-1 lg:w-1.5 h-full bg-primary shadow-[0_0_15px_rgba(255,122,0,0.5)]`} />
                                                )}

                                                <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center border shrink-0 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 ${styles.bg} ${styles.border} ${styles.color}`}>
                                                    <styles.icon className="w-6 h-6 lg:w-7 lg:h-7" />
                                                </div>

                                                <div className={`flex-1 min-w-0 space-y-1 lg:space-y-2 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                                    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 ${direction === 'rtl' ? 'sm:flex-row-reverse' : ''}`}>
                                                        <h3 className={`text-base lg:text-lg font-black tracking-tight uppercase font-geist-mono italic truncate ${notif.unread ? 'text-white' : 'text-neutral-500'}`}>
                                                            {notif.title}
                                                        </h3>
                                                        <span className="text-[8px] lg:text-[10px] font-black text-neutral-800 uppercase tracking-widest italic tabular-nums">{notif.time}</span>
                                                    </div>
                                                    <p className="text-xs lg:text-sm font-medium text-neutral-600 leading-relaxed italic line-clamp-2 sm:line-clamp-none">{notif.description}</p>

                                                    <div className={`flex items-center gap-4 lg:gap-6 pt-3 lg:pt-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                        <button className={`text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all italic`}>
                                                            Investigate Trace <ExternalLink className="w-3 h-3" />
                                                        </button>
                                                        <button className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-neutral-800 hover:text-white transition-colors italic">
                                                            Archive Log
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <div className="h-64 lg:h-80 border-2 border-dashed border-white/5 rounded-2xl lg:rounded-[3rem] flex flex-col items-center justify-center space-y-4 lg:space-y-6 bg-white/[0.01]">
                                <Mail className="w-12 h-12 lg:w-16 lg:h-16 text-neutral-900" />
                                <div className="text-center px-6">
                                    <h3 className="text-lg lg:text-xl font-black text-neutral-800 uppercase font-geist-mono italic">Silence in the system</h3>
                                    <p className="text-[8px] lg:text-[10px] font-black text-neutral-900 uppercase tracking-widest mt-2 italic">All neurons are stable. No active triggers.</p>
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );

}
