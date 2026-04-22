import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Button } from '../../components/button';
import { User, Mail, Shield, MapPin, Camera, Save, LogOut, Key, Globe, Bell } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { toast } from 'sonner';
import { useState } from 'react';

export function Profile() {
    const { t, direction } = useLanguage();
    const [user] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            // Mock backend update 
            toast.success('Profile credentials synchronized');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    return (
        <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <User className="w-5 h-5 lg:w-6 lg:h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                            Identity Node
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
                        {t('profile.title') || 'USER PROFILE'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('profile.management') || 'CREDENTIAL VAULT'}</span>
                    </h1>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 lg:gap-4 w-full xl:w-auto">
                    <button onClick={handleLogout} className="h-14 lg:h-16 px-6 lg:px-8 rounded-xl lg:rounded-2xl bg-white/[0.02] border border-white/5 font-black uppercase tracking-widest text-[10px] gap-3 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 transition-all w-full sm:w-auto italic text-neutral-600 flex items-center justify-center">
                        <LogOut className="w-4 h-4" />
                        Terminate Session
                    </button>
                    <Button variant="primary" onClick={handleSave} disabled={loading} className="h-14 lg:h-16 px-8 lg:px-10 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 italic w-full sm:flex-1">
                        <Save className="w-4 h-4 lg:w-5 lg:h-5" />
                        Synchronize Data
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
                {/* Profile Card */}
                <div className="lg:col-span-1 space-y-6 lg:space-y-8">
                    <Card variant="obsidian" className="overflow-hidden relative group bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem] border-white/5 text-center">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <CardContent className="p-8 lg:p-10 flex flex-col items-center">
                            <div className="relative group/avatar">
                                <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-[2.5rem] lg:rounded-[3rem] bg-white/[0.05] border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-all duration-500 relative overflow-hidden">
                                    <User className="w-16 h-16 lg:w-20 lg:h-20 text-neutral-800 group-hover:text-primary transition-colors" />
                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                                        <Camera className="w-6 h-6 lg:w-8 lg:h-8 text-white" />
                                    </div>
                                </div>
                                <div className="absolute -bottom-2 -right-2 w-8 h-8 lg:w-10 lg:h-10 bg-primary rounded-xl lg:rounded-2xl flex items-center justify-center text-black shadow-xl">
                                    <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-black rounded-full animate-ping" />
                                </div>
                            </div>

                            <div className="mt-8 space-y-2">
                                <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">{user.name}</h3>
                                <p className="text-[10px] font-black text-neutral-600 uppercase tracking-widest italic">{user.role?.replace('_', ' ')} NODE</p>
                            </div>

                            <div className="w-full h-px bg-white/5 my-6 lg:my-8" />

                            <div className="w-full space-y-3 lg:space-y-4">
                                <div className={`flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl lg:rounded-2xl ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`flex items-center gap-3 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <Shield className="w-4 h-4 text-primary" />
                                        <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-500">Security Layer</span>
                                    </div>
                                    <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-white italic">L1 Protected</span>
                                </div>
                                <div className={`flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl lg:rounded-2xl ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`flex items-center gap-3 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <Globe className="w-4 h-4 text-primary" />
                                        <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-500">Region</span>
                                    </div>
                                    <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-white italic">EU-WEST</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card variant="obsidian" className="p-6 lg:p-8 border-primary/20 bg-primary/5 rounded-2xl lg:rounded-[2rem]">
                        <div className={`flex items-start gap-4 ${direction === 'rtl' ? 'flex-row-reverse text-right' : ''}`}>
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
                                <Key className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-[10px] lg:text-xs font-black text-white uppercase tracking-widest mb-1 italic">Security Advisory</h4>
                                <p className="text-[8px] lg:text-[10px] font-bold text-neutral-600 leading-relaxed italic">Your account is using legacy encryption. We recommend upgrading to Quantum-Shield™ for enhanced protection.</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Settings Form */}
                <div className="lg:col-span-2 space-y-6 lg:space-y-8">
                    <Card variant="obsidian" className="border-white/5 overflow-hidden bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]">
                        <CardHeader className={`p-6 lg:p-10 border-b border-white/5 bg-white/[0.03] ${direction === 'rtl' ? 'text-right' : ''}`}>
                            <CardTitle className="text-lg lg:text-xl font-black text-white uppercase tracking-widest font-geist-mono italic">Configuration Matrix</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 lg:p-10 space-y-6 lg:space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Full Identifier</label>
                                    <div className="relative group">
                                        <User className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                                        <input type="text" className={`w-full h-14 lg:h-16 ${direction === 'rtl' ? 'pr-14 lg:pr-14 pl-6' : 'pl-14 lg:pl-14 pr-6'} bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white font-bold text-sm lg:text-base focus:border-primary/40 outline-none transition-all italic`} defaultValue={user.name} />
                                    </div>
                                </div>
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Network Address</label>
                                    <div className="relative group">
                                        <Mail className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                                        <input type="email" className={`w-full h-14 lg:h-16 ${direction === 'rtl' ? 'pr-14 lg:pr-14 pl-6' : 'pl-14 lg:pl-14 pr-6'} bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white font-bold text-sm lg:text-base focus:border-primary/40 outline-none transition-all italic`} defaultValue={user.email} />
                                    </div>
                                </div>
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Phonetic ID (Mobile)</label>
                                    <div className="relative group">
                                        <MapPin className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                                        <input type="text" className={`w-full h-14 lg:h-16 ${direction === 'rtl' ? 'pr-14 lg:pr-14 pl-6' : 'pl-14 lg:pl-14 pr-6'} bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white font-bold text-sm lg:text-base focus:border-primary/40 outline-none transition-all italic`} defaultValue={user.phone || '+1 (555) 000-0000'} />
                                    </div>
                                </div>
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Interface Language</label>
                                    <div className="relative group">
                                        <Globe className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                                        <select className={`w-full h-14 lg:h-16 ${direction === 'rtl' ? 'pr-14 lg:pr-14 pl-6' : 'pl-14 lg:pl-14 pr-6'} bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white font-bold text-sm lg:text-base focus:border-primary/40 outline-none transition-all appearance-none italic`}>
                                            <option>English (Global)</option>
                                            <option>Arabic (RTL)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className={`pt-4 lg:pt-8 space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Biographical Metadata</label>
                                <textarea className="w-full h-32 lg:h-40 p-6 bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white font-bold text-sm lg:text-base focus:border-primary/40 outline-none transition-all resize-none italic" defaultValue={`Node role: ${user.role}. System access authorized.`} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card variant="obsidian" className="border-white/5 overflow-hidden bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]">
                        <CardHeader className={`p-6 lg:p-10 border-b border-white/5 bg-white/[0.03] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${direction === 'rtl' ? 'sm:flex-row-reverse text-right' : ''}`}>
                            <CardTitle className="text-lg lg:text-xl font-black text-white uppercase tracking-widest font-geist-mono italic">Security Protocol</CardTitle>
                            <Button variant="ghost" className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-primary gap-2 h-fit p-0 hover:bg-transparent italic hover:text-white transition-colors">
                                <Bell className="w-3 h-3 lg:w-3.5 lg:h-3.5" /> Force Reset Across All Nodes
                            </Button>
                        </CardHeader>
                        <CardContent className="p-6 lg:p-10">
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Current Key</label>
                                    <input type="password" placeholder="••••••••••••" className="w-full h-14 lg:h-16 px-6 bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white focus:border-primary/40 outline-none transition-all" />
                                </div>
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">New Hash</label>
                                    <input type="password" placeholder="Complexity Level L1" className="w-full h-14 lg:h-16 px-6 bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white focus:border-primary/40 outline-none transition-all" />
                                </div>
                                <div className={`space-y-3 lg:space-y-4 ${direction === 'rtl' ? 'text-right' : ''}`}>
                                    <label className="text-[8px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-widest ml-1 italic">Verify Hash</label>
                                    <input type="password" placeholder="Redundant Check" className="w-full h-14 lg:h-16 px-6 bg-white/[0.05] border border-white/10 rounded-xl lg:rounded-2xl text-white focus:border-primary/40 outline-none transition-all" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
