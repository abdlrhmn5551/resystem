import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Badge } from '../../components/badge';
import { Button } from '../../components/button';
import { Shield, Check, X, ShieldAlert, Users, Save, Lock, LayoutGrid, Key, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

interface RolePermission {
    id: string;
    name: string;
    description: string;
    permissions: {
        module: string;
        actions: ('read' | 'write' | 'delete' | 'manage')[];
    }[];
}

export function Roles() {
    const { t, direction } = useLanguage();
    const [activeRole, setActiveRole] = useState<string>('super_admin');

    const roles: RolePermission[] = [
        {
            id: 'super_admin',
            name: 'Super Admin',
            description: 'Full access to all system modules and global configurations',
            permissions: [
                { module: 'Dashboard', actions: ['read', 'write', 'delete', 'manage'] },
                { module: 'Products', actions: ['read', 'write', 'delete', 'manage'] },
                { module: 'Orders', actions: ['read', 'write', 'delete', 'manage'] },
                { module: 'Employees', actions: ['read', 'write', 'delete', 'manage'] },
                { module: 'POS', actions: ['read', 'write', 'delete', 'manage'] },
            ],
        },
        {
            id: 'admin',
            name: 'Branch Admin',
            description: 'Full inventory management and workforce operational oversight',
            permissions: [
                { module: 'Dashboard', actions: ['read'] },
                { module: 'Products', actions: ['read', 'write', 'delete'] },
                { module: 'Orders', actions: ['read', 'write', 'manage'] },
                { module: 'POS', actions: ['read', 'write', 'manage'] },
            ],
        },
        {
            id: 'cashier',
            name: 'Cashier',
            description: 'Standard transaction processing and basic order history',
            permissions: [
                { module: 'Dashboard', actions: [] },
                { module: 'Products', actions: ['read'] },
                { module: 'Orders', actions: ['read', 'write'] },
                { module: 'POS', actions: ['read', 'write'] },
            ],
        },
    ];

    const modules = ['Dashboard', 'Products', 'Orders', 'Employees', 'POS'];
    const actions: ('read' | 'write' | 'delete' | 'manage')[] = ['read', 'write', 'delete', 'manage'];

    const selectedRole = roles.find(r => r.id === activeRole) || roles[0];

    const hasPermission = (module: string, action: string) => {
        const modPerm = selectedRole.permissions.find(p => p.module === module);
        return modPerm?.actions.includes(action as any) || false;
    };

    const handleSave = () => {
        toast.success(t('manage.save') || 'Permissions Synchronized');
    };

    return (
        <div className={`space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right' : 'text-left'} pb-20`}>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <Lock className="w-6 h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[10px] font-black uppercase tracking-widest">
                            Access Control
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white font-geist-mono">
                        {t('roles.title') || 'USER ROLES'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('roles.management') || 'PERMISSION MATRIX'}</span>
                    </h1>
                </div>

                <Button variant="primary" size="lg" className="h-16 px-10 rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-xs gap-3" onClick={handleSave}>
                    <Save className="w-5 h-5" />
                    {t('manage.save') || 'Commit Permissions'}
                </Button>
            </div>

            <div className={`grid grid-cols-1 lg:grid-cols-4 gap-10 ${direction === 'rtl' ? 'flex-row-reverse text-right' : ''}`}>
                {/* Roles Side Selection */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="flex items-center gap-2 px-2">
                        <LayoutGrid className="w-4 h-4 text-neutral-600" />
                        <h3 className="font-black text-[10px] tracking-[0.3em] text-neutral-500 uppercase">{t('roles.user_roles') || 'IDENTITIES'}</h3>
                    </div>

                    <div className="space-y-4">
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                onClick={() => setActiveRole(role.id)}
                                className={`w-full p-6 p-6 rounded-[2rem] transition-all duration-500 border relative group overflow-hidden ${activeRole === role.id
                                    ? 'bg-white shadow-[0_20px_50px_rgba(255,255,255,0.05)] border-white/20'
                                    : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/[0.07]'
                                    }`}
                            >
                                <div className={`flex items-center gap-5 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 border ${activeRole === role.id ? 'bg-black text-primary border-black' : 'bg-white/5 border-white/10 text-neutral-500 group-hover:text-neutral-300'}`}>
                                        <Shield className="w-6 h-6" />
                                    </div>
                                    <div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
                                        <div className={`text-lg font-black tracking-tighter uppercase font-geist-mono transition-colors ${activeRole === role.id ? 'text-black italic' : 'text-white'}`}>
                                            {role.name}
                                        </div>
                                        <div className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${activeRole === role.id ? 'text-neutral-500' : 'text-neutral-600'}`}>
                                            {role.id} level
                                        </div>
                                    </div>
                                </div>
                                {activeRole === role.id && (
                                    <motion.div
                                        layoutId="active-stroke"
                                        className="absolute inset-0 border-2 border-primary rounded-[2.2rem] pointer-events-none"
                                        initial={false}
                                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    <button className="w-full flex flex-col items-center justify-center gap-3 border-2 border-dashed border-white/10 h-32 rounded-[2rem] hover:border-primary/50 transition-all group mt-8">
                        <ShieldAlert className="w-6 h-6 text-neutral-700 group-hover:text-primary transition-colors" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-700 group-hover:text-white transition-colors">{t('roles.custom') || 'CREATE CUSTOM ROLE'}</span>
                    </button>
                </div>

                {/* Permissions Grid */}
                <div className="lg:col-span-3">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeRole}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.4 }}
                        >
                            <Card variant="obsidian" className="border-white/5 overflow-hidden">
                                <CardHeader className="p-10 border-b border-white/5 bg-white/5 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                                    <div className={`flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <div>
                                            <div className="flex items-center gap-3 mb-2 uppercase font-black text-[10px] tracking-widest text-primary italic">
                                                <Key className="w-3.5 h-3.5" />
                                                Active Profile Definition
                                            </div>
                                            <CardTitle className="text-3xl font-black text-white uppercase tracking-tight font-geist-mono italic">
                                                {selectedRole.name} <span className="text-neutral-600 font-normal ml-2 not-italic tracking-normal text-sm font-sans uppercase">— Hierarchy L{selectedRole.id === 'admin' ? 1 : selectedRole.id === 'manager' ? 2 : 3}</span>
                                            </CardTitle>
                                            <p className="text-neutral-500 font-bold mt-4 max-w-xl text-sm leading-relaxed">{selectedRole.description}</p>
                                        </div>
                                        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-6 py-3 rounded-2xl h-fit">
                                            <Users className="w-4 h-4 mr-3" />
                                            <span className="font-black text-xs uppercase tracking-widest">
                                                {(selectedRole.id === 'admin' ? 1 : selectedRole.id === 'manager' ? 3 : 12)} {t('roles.users_assigned') || 'Nodes Active'}
                                            </span>
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="overflow-x-auto min-w-full">
                                        <table className={`w-full ${direction === 'rtl' ? 'text-right' : 'text-left'} border-collapse`}>
                                            <thead>
                                                <tr className="bg-white/10">
                                                    <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.3em] text-neutral-500 border-r border-white/5 w-1/3">System Module</th>
                                                    {actions.map(action => (
                                                        <th key={action} className="px-6 py-8 text-center font-black text-[10px] uppercase tracking-[0.2em] text-neutral-500 capitalize">{t(`roles.${action}`) || action}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {modules.map((module, mIdx) => (
                                                    <motion.tr
                                                        key={module}
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: mIdx * 0.05 }}
                                                        className="group hover:bg-white/[0.02] transition-colors"
                                                    >
                                                        <td className="px-10 py-8 border-r border-white/5">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-primary/40 group-hover:bg-primary transition-all duration-500" />
                                                                <span className="font-black text-white italic tracking-tight uppercase transition-colors group-hover:text-primary font-geist-mono text-lg">{module}</span>
                                                            </div>
                                                        </td>
                                                        {actions.map(action => {
                                                            const active = hasPermission(module, action);
                                                            return (
                                                                <td key={action} className="px-6 py-8">
                                                                    <div className="flex justify-center">
                                                                        <button
                                                                            disabled
                                                                            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-700 relative overflow-hidden group/btn disabled:cursor-default ${active
                                                                                ? 'bg-primary text-black shadow-[0_0_20px_rgba(255,122,0,0.3)]'
                                                                                : 'bg-white/5 text-neutral-800'
                                                                                }`}
                                                                        >
                                                                            {active ? <Check className="w-6 h-6 stroke-[3]" /> : <X className="w-5 h-5 opacity-20" />}
                                                                            {active && (
                                                                                <motion.div
                                                                                    animate={{ opacity: [0.1, 0.3, 0.1] }}
                                                                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                                                                    className="absolute inset-0 bg-white"
                                                                                />
                                                                            )}
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            );
                                                        })}
                                                    </motion.tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className={`mt-8 p-8 rounded-[2rem] border border-primary/20 bg-primary/5 flex gap-6 items-start shadow-2xl shadow-primary/5 relative overflow-hidden ${direction === 'rtl' ? 'flex-row-reverse text-right italic' : ''}`}>
                                <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 flex-shrink-0">
                                    <ShieldAlert className="w-8 h-8" />
                                </div>
                                <div>
                                    <div className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Global Security Protocol</div>
                                    <p className="text-white font-bold leading-relaxed text-sm italic pr-12">
                                        {t('roles.warning').replace('{role}', selectedRole.name) || `Modifying permissions for ${selectedRole.name} will immediately affect ${selectedRole.id === 'admin' ? 1 : selectedRole.id === 'manager' ? 3 : 12} active terminal nodes across the network.`}
                                    </p>
                                </div>
                                <Settings className="absolute bottom-6 right-6 w-12 h-12 text-primary opacity-5" />
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

