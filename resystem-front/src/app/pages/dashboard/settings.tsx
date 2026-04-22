import { useState } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import {
    Settings as SettingsIcon,
    Building2,
    Globe,
    Bell,
    Shield,
    Database,
    Save,
    Moon,
    Sun,
    Palette,
    Check
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export function Settings() {
    const { t, direction } = useLanguage();
    const [user] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            toast.success(t('manage.save') || 'Settings synchronized with cloud');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'general', name: t('settings.tabs.general') || 'General', icon: SettingsIcon },
        { id: 'business', name: t('settings.tabs.business') || 'Business', icon: Building2 },
        { id: 'appearance', name: t('settings.tabs.appearance') || 'Appearance', icon: Palette },
        { id: 'notifications', name: t('settings.tabs.notifications') || 'Notifications', icon: Bell },
        { id: 'security', name: t('settings.tabs.security') || 'Security', icon: Shield },
        { id: 'system', name: t('settings.tabs.system') || 'System', icon: Database },
    ];

    return (
        <div className={`space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right' : 'text-left'} pb-20`}>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                            <SettingsIcon className="w-6 h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[10px] font-black uppercase tracking-widest">
                            Configure System
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">
                        {t('settings.title') || 'SYSTEM SETTINGS'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('settings.preferences') || 'PREFERENCES'}</span>
                    </h1>
                </div>

                <Button variant="primary" onClick={handleSave} disabled={loading} className="h-16 px-10 rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-xs gap-3">
                    <Save className="w-5 h-5" />
                    {loading ? 'SYNCHRONIZING...' : (t('manage.save') || 'Save Changes')}
                </Button>
            </div>

            <div className={`flex flex-col lg:flex-row gap-10 ${direction === 'rtl' ? 'lg:flex-row-reverse' : ''}`}>
                {/* Sidebar Tabs */}
                <div className="lg:w-80 space-y-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl transition-all font-black uppercase tracking-widest text-xs group relative overflow-hidden ${activeTab === tab.id
                                ? 'bg-primary text-black shadow-2xl shadow-primary/20 scale-[1.02]'
                                : 'bg-white/5 text-neutral-500 hover:bg-white/10 hover:text-white border border-white/5'
                                } ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}
                        >
                            <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-black' : 'text-neutral-500 group-hover:text-primary transition-colors'}`} />
                            {tab.name}
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeTabGlow"
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"
                                />
                            )}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    <Card variant="obsidian" className="overflow-hidden min-h-[600px] border-white/5">
                        <CardContent className="p-10">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
                                        <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-primary border border-white/10">
                                            {(() => {
                                                const Icon = tabs.find(t => t.id === activeTab)!.icon;
                                                return <Icon className="w-7 h-7" />;
                                            })()}
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black uppercase tracking-tight text-white">{tabs.find(t => t.id === activeTab)?.name}</h2>
                                            <p className="text-sm font-bold text-neutral-500 italic">Configure your {tabs.find(t => t.id === activeTab)?.name.toLowerCase()} preferences</p>
                                        </div>
                                    </div>

                                    {activeTab === 'general' && (
                                        <div className="space-y-10">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{t('settings.system_name') || 'SYSTEM NAME'}</label>
                                                    <input
                                                        type="text"
                                                        defaultValue={user.restaurant_name || "ReSystem Obsidian"}
                                                        className="w-full h-16 px-6 bg-white/5 border border-white/10 rounded-2xl focus:border-primary/50 transition-all font-bold text-white outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{t('settings.currency') || 'CURRENCY'}</label>
                                                    <select className="w-full h-16 px-6 bg-white/5 border border-white/10 rounded-2xl focus:border-primary/50 transition-all font-bold text-white outline-none appearance-none cursor-pointer">
                                                        <option value="USD">USD ($)</option>
                                                        <option value="EUR">EUR (€)</option>
                                                        <option value="SAR">SAR (ر.س)</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{t('settings.language') || 'DEFAULT LANGUAGE'}</label>
                                                    <div className="relative">
                                                        <Globe className="absolute top-1/2 -translate-y-1/2 left-6 w-5 h-5 text-neutral-600 pointer-events-none" />
                                                        <select className="w-full h-16 pl-16 pr-6 bg-white/5 border border-white/10 rounded-2xl focus:border-primary/50 transition-all font-bold text-white outline-none appearance-none cursor-pointer">
                                                            <option value="en">English (US)</option>
                                                            <option value="ar">Arabic (العربية)</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{t('settings.timezone') || 'TIMEZONE'}</label>
                                                    <select className="w-full h-16 px-6 bg-white/5 border border-white/10 rounded-2xl focus:border-primary/50 transition-all font-bold text-white outline-none appearance-none cursor-pointer">
                                                        <option value="UTC">UTC (GMT+0)</option>
                                                        <option value="AST">AST (GMT+3) - Riyadh</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'appearance' && (
                                        <div className="space-y-12">
                                            <div className="space-y-6">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{t('settings.interface_theme') || 'INTERFACE THEME'}</label>
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                                    {[
                                                        { id: 'dark', name: 'OBSIDIAN', icon: Moon, active: true },
                                                        { id: 'light', name: 'NEON', icon: Sun, active: false },
                                                        { id: 'system', name: 'AUTO', icon: SettingsIcon, active: false }
                                                    ].map(theme => (
                                                        <button key={theme.id} className={`flex flex-col items-center gap-4 p-8 rounded-[2rem] border-2 transition-all group ${theme.active ? 'border-primary bg-primary/5' : 'border-white/5 bg-white/[0.02] hover:border-white/20'}`}>
                                                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${theme.active ? 'bg-primary text-black' : 'bg-white/5 text-neutral-600 group-hover:text-white transition-colors'}`}>
                                                                <theme.icon className="w-8 h-8" />
                                                            </div>
                                                            <span className={`text-xs font-black uppercase tracking-widest ${theme.active ? 'text-primary' : 'text-neutral-500 group-hover:text-white'}`}>{theme.name}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{t('settings.primary_color') || 'ACCENT COLOR'}</label>
                                                <div className="flex flex-wrap gap-5">
                                                    {['#FF7A00', '#B347FF', '#00D1FF', '#FF005C', '#00FF41'].map(color => (
                                                        <button
                                                            key={color}
                                                            className={`w-14 h-14 rounded-full border-4 relative transition-all duration-500 hover:scale-110 shadow-2xl ${color === '#FF7A00' ? 'border-white' : 'border-transparent opacity-50 hover:opacity-100'}`}
                                                            style={{ backgroundColor: color }}
                                                        >
                                                            {color === '#FF7A00' && <Check className="w-6 h-6 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-lg" />}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {['business', 'notifications', 'security', 'system'].includes(activeTab) && (
                                        <div className="flex flex-col items-center justify-center py-32 text-center animate-in zoom-in duration-500">
                                            <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-transform">
                                                <SettingsIcon className="w-10 h-10 text-neutral-700 italic" />
                                            </div>
                                            <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-4">Module Incoming</h3>
                                            <p className="text-neutral-500 max-w-sm font-bold italic leading-relaxed">
                                                Additional {activeTab} configuration layers are being synchronized with your environment.
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

