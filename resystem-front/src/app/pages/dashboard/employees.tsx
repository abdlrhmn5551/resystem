import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import { UserPlus, Mail, Shield, Calendar, Edit, X, Save, UserCheck, Search, Filter } from 'lucide-react';
import { api, type Employee } from '../../lib/api';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export function Employees() {
    const { t, direction } = useLanguage();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Employee>>({});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const data = await api.employees.getAll();
            setEmployees(data);
        } catch (error) {
            toast.error('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!editForm.name || !editForm.email || !editForm.role) {
            return toast.error('Please fill in required fields');
        }
        try {
            await api.employees.save(editForm);
            toast.success(editForm.id ? 'Employee updated' : 'Employee created');
            setIsEditing(null);
            setEditForm({});
            loadData();
        } catch (error) {
            toast.error('Failed to save employee');
        }
    };

    return (
        <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
            {/* Header */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center text-primary">
                            <UserPlus className="w-5 h-5 lg:w-6 lg:h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
                            Human Capital
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
                        {t('employees.title') || 'TEAM MEMBERS'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('employees.management') || 'WORKFORCE OPS'}</span>
                    </h1>
                </div>

                {!isEditing && (
                    <Button variant="primary" size="lg" className="h-14 lg:h-16 px-8 lg:px-10 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 italic w-full xl:w-auto" onClick={() => {
                        setIsEditing('new');
                        setEditForm({});
                    }}>
                        <UserPlus className="w-4 h-4 lg:w-5 lg:h-5" />
                        {t('employees.add') || 'Hire Member'}
                    </Button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {isEditing && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="relative"
                    >
                        <Card variant="obsidian" className="border-primary/30 relative overflow-hidden bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-purple-500 to-primary animate-pulse" />
                            <CardContent className="p-6 lg:p-10">
                                <div className="flex items-center justify-between mb-8 lg:mb-10">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                                            <UserCheck className="w-6 h-6 lg:w-7 lg:h-7" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl lg:text-2xl font-black uppercase tracking-tight text-white italic leading-none">
                                                {isEditing === 'new' ? t('employees.create') || 'NEW EMPLOYEE' : t('employees.edit_title') || 'EVOLVE PROFILE'}
                                            </h2>
                                            <p className="text-[8px] lg:text-[10px] font-bold text-neutral-600 uppercase tracking-widest mt-1">Operational Role Assignment</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => setIsEditing(null)} className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-white/5 border border-white/10 hover:bg-rose-500/10 hover:text-rose-500 transition-all">
                                        <X className="w-5 h-5 lg:w-6 lg:h-6" />
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">{t('employees.name_label') || 'FULL NAME'}</label>
                                        <input
                                            type="text"
                                            value={editForm.name || ''}
                                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            className={`w-full h-14 lg:h-16 px-6 bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl focus:border-primary/30 transition-all font-bold text-white outline-none placeholder:text-neutral-800 italic`}
                                            placeholder="Member Identity..."
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">{t('employees.email_label') || 'EMAIL ADDRESS'}</label>
                                        <div className="relative">
                                            <Mail className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-800 pointer-events-none`} />
                                            <input
                                                type="email"
                                                value={editForm.email || ''}
                                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                                className={`w-full h-14 lg:h-16 ${direction === 'rtl' ? 'pr-14 lg:pr-16 pl-6' : 'pl-14 lg:pl-16 pr-6'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl focus:border-primary/30 transition-all font-bold text-white outline-none placeholder:text-neutral-800 italic`}
                                                placeholder="auth@resystem.io"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">{t('employees.role_label') || 'OPERATIONAL ROLE'}</label>
                                        <div className="relative">
                                            <Shield className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-800 pointer-events-none`} />
                                            <select
                                                value={editForm.role || ''}
                                                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                                className={`w-full h-14 lg:h-16 ${direction === 'rtl' ? 'pr-14 lg:pr-16 pl-6' : 'pl-14 lg:pl-16 pr-6'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl focus:border-primary/30 transition-all font-bold text-white outline-none appearance-none cursor-pointer italic`}
                                            >
                                                <option value="" className="bg-neutral-900">Select Protocol Role...</option>
                                                <option value="admin" className="bg-neutral-900">Admin</option>
                                                <option value="manager" className="bg-neutral-900">Manager</option>
                                                <option value="cashier" className="bg-neutral-900">Cashier</option>
                                                <option value="cook" className="bg-neutral-900">Cook</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">SECURE PIN (4 DIGITS)</label>
                                        <input
                                            type="text"
                                            maxLength={4}
                                            value={editForm.pin || ''}
                                            onChange={(e) => setEditForm({ ...editForm, pin: e.target.value.replace(/\D/g, '') })}
                                            className={`w-full h-14 lg:h-16 px-6 bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl focus:border-primary/30 transition-all font-bold text-white outline-none placeholder:text-neutral-800 italic`}
                                            placeholder="Access Code..."
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">CONTACT NUMBER</label>
                                        <input
                                            type="text"
                                            value={editForm.phone || ''}
                                            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                            className={`w-full h-14 lg:h-16 px-6 bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl focus:border-primary/30 transition-all font-bold text-white outline-none placeholder:text-neutral-800 italic`}
                                            placeholder="+123..."
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 italic">{t('manage.status') || 'DEPLOYMENT STATUS'}</label>
                                        <div className="flex h-14 lg:h-16 p-1.5 bg-white/[0.02] rounded-xl lg:rounded-2xl w-full border border-white/10">
                                            <button
                                                onClick={() => setEditForm({ ...editForm, status: 'active' })}
                                                className={`flex-1 flex items-center justify-center rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest transition-all italic ${editForm.status === 'active' || !editForm.status ? 'bg-primary text-black shadow-lg' : 'text-neutral-700 hover:text-neutral-500'}`}
                                            >
                                                {t('products.status_active') || 'ACTIVE'}
                                            </button>
                                            <button
                                                onClick={() => setEditForm({ ...editForm, status: 'inactive' })}
                                                className={`flex-1 flex items-center justify-center rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest transition-all italic ${editForm.status === 'inactive' ? 'bg-white/10 text-rose-500 shadow-lg' : 'text-neutral-700 hover:text-neutral-500'}`}
                                            >
                                                {t('products.status_inactive') || 'SUSPENDED'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 mt-8 lg:mt-12 pt-8 lg:pt-10 border-t border-white/5">
                                    <Button variant="ghost" onClick={() => setIsEditing(null)} className="h-14 lg:h-16 px-10 rounded-xl lg:rounded-2xl border border-white/10 font-black uppercase tracking-widest text-[10px] italic text-neutral-400 w-full sm:w-auto">
                                        {t('manage.cancel') || 'Discard'}
                                    </Button>
                                    <Button variant="primary" onClick={handleSave} className="h-14 lg:h-16 px-12 rounded-xl lg:rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] gap-3 italic w-full sm:flex-1">
                                        <Save className="w-5 h-5" />
                                        {isEditing === 'new' ? t('manage.create') || 'Commit Personnel' : t('manage.update') || 'Update Records'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toolbar */}
            {!isEditing && (
                <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6">
                    <div className="flex-1 relative w-full group">
                        <Search className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-5 h-5 lg:w-6 lg:h-6 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                        <input
                            type="text"
                            placeholder="Search personnel by name, email or role..."
                            className={`w-full h-14 lg:h-18 ${direction === 'rtl' ? 'pr-14 lg:pr-18 pl-8' : 'pl-14 lg:pl-18 pr-8'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-2xl text-sm lg:text-lg font-bold text-white focus:border-primary/30 transition-all outline-none placeholder:text-neutral-800 italic`}
                        />
                    </div>
                    <Button variant="ghost" className="h-14 lg:h-18 px-10 rounded-xl lg:rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 font-black uppercase tracking-widest text-[10px] w-full lg:w-auto italic text-neutral-400">
                        <Filter className={`w-4 h-4 lg:w-5 lg:h-5 ${direction === 'rtl' ? 'ml-3' : 'mr-3'}`} />
                        Protocol Filters
                    </Button>
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                    {[1, 2].map(i => (
                        <Card key={i} variant="obsidian" className="h-48 lg:h-64 border-white/5 animate-pulse bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                    {employees.map((employee, i) => (
                        <motion.div
                            key={employee.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="h-full"
                        >
                            <Card variant="obsidian" className="group border-white/5 hover:border-primary/20 transition-all duration-500 overflow-hidden relative h-full bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]">
                                <div className="absolute top-0 right-0 w-24 h-24 lg:w-32 lg:h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                <CardContent className="p-6 lg:p-10 flex flex-col h-full">
                                    <div className={`flex items-start justify-between gap-4 lg:gap-6 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`flex items-center gap-4 lg:gap-8 ${direction === 'rtl' ? 'flex-row-reverse text-right' : ''}`}>
                                            <div className="relative">
                                                <div className="w-16 h-16 lg:w-24 lg:h-24 bg-white/5 border border-white/10 rounded-2xl lg:rounded-[2.5rem] flex items-center justify-center text-primary font-black text-xl lg:text-3xl group-hover:bg-primary group-hover:text-black transition-all duration-500 relative z-10 italic">
                                                    {employee.name.charAt(0)}
                                                </div>
                                                <motion.div
                                                    animate={{ scale: [1, 1.2, 1] }}
                                                    transition={{ repeat: Infinity, duration: 2 }}
                                                    className={`absolute -bottom-1.5 -right-1.5 lg:-bottom-2 lg:-right-2 w-6 h-6 lg:w-8 lg:h-8 rounded-full border-4 border-[#0B0B0B] z-20 ${employee.status === 'active' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-neutral-800'}`}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-black text-xl lg:text-3xl tracking-tighter text-white uppercase italic group-hover:text-primary transition-colors truncate">{employee.name}</h3>
                                                <div className={`flex items-center gap-2 mt-1 lg:mt-2 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                    <Shield className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-primary" />
                                                    <span className="text-[8px] lg:text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] italic">{employee.role}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={() => {
                                            setIsEditing(employee.id);
                                            setEditForm(employee);
                                        }} className="w-10 h-10 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-white/5 border border-white/10 hover:bg-primary/10 hover:text-primary transition-all flex-shrink-0 text-neutral-600">
                                            <Edit className="w-5 h-5 lg:w-6 lg:h-6" />
                                        </Button>
                                    </div>

                                    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6 mt-6 lg:mt-12 pt-6 lg:pt-8 border-t border-white/5 flex-grow ${direction === 'rtl' ? 'text-right' : ''}`}>
                                        <div className={`flex items-center gap-4 text-neutral-600 group-hover:text-neutral-400 transition-colors ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 flex-shrink-0">
                                                <Mail className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-primary" />
                                            </div>
                                            <span className="text-xs lg:text-sm font-bold tabular-nums truncate italic">{employee.email}</span>
                                        </div>
                                        <div className={`flex items-center gap-4 text-neutral-600 group-hover:text-neutral-400 transition-colors ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 flex-shrink-0">
                                                <Calendar className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-primary" />
                                            </div>
                                            <span className="text-[8px] lg:text-[10px] font-black tabular-nums uppercase tracking-widest italic">{t('employees.joined') || 'JOINED'} {employee.joinedAt}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
