import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import { MapPin, User, Building2, Plus, Edit, Phone, Clock, Globe, Navigation, Search } from 'lucide-react';
import { api, type Branch } from '../../lib/api';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion } from 'framer-motion';

export function Branches() {
    const { t, direction } = useLanguage();
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await api.branches.getAll();
            setBranches(data);
        } catch (error) {
            toast.error('Failed to load branches');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <Globe className="w-5 h-5 lg:w-6 lg:h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                            Global Network
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
                        {t('branches.title') || 'BRANCHES'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('branches.management') || 'LOCATION ARCHITECTURE'}</span>
                    </h1>
                </div>

                <Button variant="primary" size="lg" className="h-14 lg:h-16 px-8 lg:px-10 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 italic w-full xl:w-auto">
                    <Plus className="w-4 h-4 lg:w-5 lg:h-5" />
                    {t('branches.add') || 'Deploy New Node'}
                </Button>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6">
                <div className="flex-1 relative w-full group">
                    <Search className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-5 h-5 lg:w-6 lg:h-6 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                    <input
                        type="text"
                        placeholder="Search across all active nodes and jurisdictions..."
                        className={`w-full h-14 lg:h-18 ${direction === 'rtl' ? 'pr-14 lg:pr-18 pl-8' : 'pl-14 lg:pl-18 pr-8'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl text-sm lg:text-lg font-bold text-white focus:border-primary/30 transition-all outline-none placeholder:text-neutral-800 italic`}
                    />
                </div>
                <div className="flex items-center gap-2 p-1.5 bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl h-14 lg:h-18 px-3 lg:px-4 w-full lg:w-auto">
                    <div className="flex-1 lg:flex-none px-4 lg:px-5 h-full flex items-center justify-center bg-primary text-black rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest italic cursor-default shadow-lg shadow-primary/20">View Grid</div>
                    <div className="flex-1 lg:flex-none px-4 lg:px-5 h-full flex items-center justify-center text-neutral-700 hover:text-neutral-400 rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest transition-colors cursor-pointer italic">View Map</div>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                    {[1, 2, 3].map(i => (
                        <Card key={i} variant="obsidian" className="h-64 lg:h-80 border-white/5 animate-pulse bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                    {branches.map((branch, i) => (
                        <motion.div
                            key={branch.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            <Card variant="obsidian" className="group hover:border-primary/20 transition-all duration-500 relative overflow-hidden h-full flex flex-col bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem] border-white/5">
                                <div className="absolute top-0 right-0 w-24 h-24 lg:w-32 lg:h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className={`h-1 lg:h-1.5 w-full bg-gradient-to-r relative z-10 transition-all duration-500 ${branch.status === 'active' ? 'from-primary to-purple-500 shadow-[0_5px_15px_rgba(255,122,0,0.3)]' : 'from-neutral-800 to-neutral-900 group-hover:from-neutral-700'}`} />

                                <CardContent className="p-6 lg:p-8 flex-1 flex flex-col">
                                    <div className={`flex justify-between items-start mb-8 lg:mb-10 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`flex gap-4 lg:gap-5 min-w-0 ${direction === 'rtl' ? 'flex-row-reverse text-right' : ''}`}>
                                            <div className="w-14 h-14 lg:w-16 lg:h-16 bg-white/5 border border-white/10 rounded-2xl lg:rounded-[2rem] flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-black transition-all duration-500 relative overflow-hidden flex-shrink-0 italic">
                                                <Building2 className="w-6 h-6 lg:w-8 lg:h-8 relative z-10" />
                                                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-xl lg:text-2xl font-black text-white italic tracking-tighter uppercase font-geist-mono transition-colors group-hover:text-primary truncate">{branch.name}</h3>
                                                <div className={`flex items-center gap-2 text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 mt-1 lg:mt-2 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                    <MapPin className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-primary flex-shrink-0" />
                                                    <span className="line-clamp-1 italic">{branch.address}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 mb-8 lg:mb-10 flex-1 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                                        <div className="p-4 lg:p-5 bg-white/[0.02] border border-white/5 rounded-xl lg:rounded-[1.5rem] group-hover:bg-white/[0.08] transition-all duration-500">
                                            <div className={`flex items-center gap-2 text-[7px] lg:text-[8px] font-black text-neutral-700 mb-2 uppercase tracking-[0.2em] italic ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                <User className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-primary" /> {t('branches.manager') || 'COMMANDER'}
                                            </div>
                                            <div className="font-bold text-white text-[10px] lg:text-xs uppercase tracking-wider tabular-nums italic truncate group-hover:text-primary transition-colors">{branch.manager}</div>
                                        </div>
                                        <div className="p-4 lg:p-5 bg-white/[0.02] border border-white/5 rounded-xl lg:rounded-[1.5rem] group-hover:bg-white/[0.08] transition-all duration-500">
                                            <div className={`flex items-center gap-2 text-[7px] lg:text-[8px] font-black text-neutral-700 mb-2 uppercase tracking-[0.2em] italic ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                <Navigation className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-primary" /> {t('branches.status_label') || 'LOGISTICS'}
                                            </div>
                                            <div className={`font-black text-[9px] lg:text-[10px] uppercase tracking-widest flex items-center gap-2 italic ${branch.status === 'active' ? 'text-emerald-500' : 'text-neutral-700'} ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full ${branch.status === 'active' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-neutral-800'}`} />
                                                {branch.status === 'active' ? (t('branches.open_now') || 'OPERATIONAL') : (t('products.status_inactive') || 'OFFLINE')}
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`flex flex-wrap lg:flex-nowrap gap-2 lg:gap-3 border-t border-white/5 pt-6 lg:pt-8 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <Button variant="ghost" className="flex-1 min-w-[100px] h-12 lg:h-14 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl lg:rounded-2xl font-black text-[8px] lg:text-[10px] uppercase tracking-[0.2em] italic gap-2 lg:gap-3 text-neutral-600 transition-all">
                                            <Phone className="w-3 h-3 lg:w-3.5 lg:h-3.5" /> {t('branches.contact') || 'TERMINAL'}
                                        </Button>
                                        <Button variant="ghost" className="flex-1 min-w-[100px] h-12 lg:h-14 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl lg:rounded-2xl font-black text-[8px] lg:text-[10px] uppercase tracking-[0.2em] italic gap-2 lg:gap-3 text-primary transition-all">
                                            <Clock className="w-3 h-3 lg:w-3.5 lg:h-3.5" /> {t('branches.shifts') || 'CYCLES'}
                                        </Button>
                                        <Button variant="ghost" size="icon" className="w-12 h-12 lg:w-14 lg:h-14 bg-white/5 hover:bg-primary/10 hover:text-primary border border-white/5 rounded-xl lg:rounded-2xl transition-all group/edit flex-shrink-0 text-neutral-700">
                                            <Edit className="w-4 h-4 lg:w-5 lg:h-5 group-hover/edit:rotate-12 transition-transform" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}

                    <button className="border-2 border-dashed border-white/5 rounded-2xl lg:rounded-[2.5rem] flex flex-col items-center justify-center p-8 lg:p-10 hover:bg-white/[0.02] hover:border-primary/30 transition-all group min-h-[300px] lg:min-h-[350px]">
                        <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-white/[0.02] border border-white/10 flex items-center justify-center mb-6 lg:mb-8 group-hover:scale-110 group-hover:bg-primary group-hover:text-black transition-all duration-500 shadow-xl group-hover:shadow-primary/20 italic">
                            <Plus className="w-8 h-8 lg:w-10 lg:h-10" />
                        </div>
                        <div className="font-black text-lg lg:text-xl text-white uppercase tracking-tighter italic font-geist-mono transition-colors group-hover:text-primary">{t('branches.add_teaser') || 'EXPAND_GEOGRAPHY'}</div>
                        <div className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.3em] text-neutral-700 mt-3 lg:mt-4 group-hover:text-neutral-500 transition-colors uppercase leading-tight italic">{t('branches.add_teaser_desc') || 'Initialize new region node'}</div>
                    </button>
                </div>
            )}
        </div>
    );

}

