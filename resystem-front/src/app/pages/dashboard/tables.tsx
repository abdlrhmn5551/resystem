import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, MapPin, Users, QrCode, Trash2, X, AlertCircle } from 'lucide-react';
import { Button } from '../../components/button';
import { Badge } from '../../components/badge';
import { api as apiServices } from '../../lib/api';
import { useLanguage } from '../../context/LanguageContext';

export function Tables() {
    const { t, direction } = useLanguage();
    const [tables, setTables] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newTable, setNewTable] = useState({ table_number: '', capacity: '', location: '' });

    useEffect(() => {
        loadTables();
    }, []);

    const loadTables = async () => {
        try {
            const data = await apiServices.tables.getAll();
            setTables(data);
        } catch (error) {
            console.error('Failed to load tables', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async () => {
        try {
            await apiServices.tables.save({
                table_number: newTable.table_number,
                capacity: parseInt(newTable.capacity) || 4,
                location: newTable.location
            });
            setIsAddModalOpen(false);
            setNewTable({ table_number: '', capacity: '', location: '' });
            loadTables();
        } catch (error) {
            console.error('Failed to create table', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this table?')) return;
        try {
            await apiServices.tables.delete(id);
            loadTables();
        } catch (error) {
            console.error('Failed to delete table', error);
        }
    };

    const filteredTables = tables.filter(t => 
        t.table_number.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (t.location && t.location.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/[0.02] p-6 rounded-3xl border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
                <div className="relative z-10">
                    <h1 className="text-3xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                        {t('sidebar.tables') || 'Tables System'}
                        <Badge variant="primary" className="text-xs bg-primary/20 text-primary border border-primary/30 py-1">v2.0</Badge>
                    </h1>
                    <p className="text-neutral-400 font-medium mt-2 max-w-lg">Manage restaurant tables, capacities, and auto-generated QR ordering links.</p>
                </div>
                <Button onClick={() => setIsAddModalOpen(true)} className="relative z-10 bg-white text-black hover:bg-neutral-200 h-12 px-6 rounded-2xl font-black uppercase tracking-widest shadow-[0_0_40px_rgba(255,255,255,0.2)] transition-all hover:scale-105">
                    <Plus className="w-5 h-5 mr-2" /> Add Table
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 group-focus-within:text-white transition-colors`} />
                    <input
                        type="text"
                        placeholder="Search tables by number or location..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full h-14 bg-white/5 border border-white/10 rounded-2xl ${direction === 'rtl' ? 'pr-14 pl-5' : 'pl-14 pr-5'} text-white placeholder:text-neutral-600 focus:border-white/30 focus:bg-white/10 outline-none transition-all font-medium`}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-48 bg-white/5 rounded-3xl border border-white/5 animate-pulse" />
                    ))}
                </div>
            ) : filteredTables.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/[0.02] border border-white/5 rounded-3xl border-dashed">
                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
                        <QrCode className="w-10 h-10 text-neutral-500" />
                    </div>
                    <h3 className="text-xl font-black text-white mb-2">No Tables Found</h3>
                    <p className="text-neutral-500 font-medium">Create a table to start generating QR codes.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTables.map(table => (
                        <motion.div key={table.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 group hover:bg-white/[0.04] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity" />
                            
                            <div className="flex justify-between items-start mb-6 relative z-10">
                                <div>
                                    <div className="text-sm font-bold text-neutral-500 uppercase tracking-widest mb-1">Table Number</div>
                                    <h3 className="text-3xl font-black text-white tabular-nums tracking-tighter">{table.table_number}</h3>
                                </div>
                                <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-primary/20 transition-colors border border-white/5 group-hover:border-primary/30">
                                    <QrCode className="w-8 h-8 text-neutral-400 group-hover:text-primary transition-colors" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
                                <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                    <div className="flex items-center gap-2 text-neutral-400 mb-2">
                                        <Users className="w-4 h-4" />
                                        <span className="text-xs font-black uppercase tracking-widest">Capacity</span>
                                    </div>
                                    <span className="text-lg font-black text-white tabular-nums">{table.capacity}</span>
                                </div>
                                <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                                    <div className="flex items-center gap-2 text-neutral-400 mb-2">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-xs font-black uppercase tracking-widest">Zone</span>
                                    </div>
                                    <span className="text-sm font-bold text-white truncate block">{table.location || 'Main Area'}</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
                                <div className="text-xs text-neutral-500 font-medium flex items-center gap-1.5">
                                    <AlertCircle className="w-4 h-4" /> Status: <span className="text-emerald-400 capitalize font-bold">{table.status}</span>
                                </div>
                                <button onClick={() => handleDelete(table.id)} className="w-10 h-10 flex items-center justify-center bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-colors border border-rose-500/20">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Add Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0A0A0A] border border-white/10 rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl relative">
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-8">
                                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">New Table</h2>
                                    <button onClick={() => setIsAddModalOpen(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
                                        <X className="w-5 h-5 text-white" />
                                    </button>
                                </div>
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-neutral-500">Table Identifier / Number</label>
                                        <input type="text" value={newTable.table_number} onChange={e => setNewTable({...newTable, table_number: e.target.value})} className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-5 text-white font-black text-lg focus:border-primary outline-none transition-colors" placeholder="e.g. 12, T-05, VIP-1" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-neutral-500">Seating Capacity</label>
                                        <input type="number" value={newTable.capacity} onChange={e => setNewTable({...newTable, capacity: e.target.value})} className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-5 text-white font-black text-lg focus:border-primary outline-none transition-colors" placeholder="e.g. 4" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-neutral-500">Location / Zone</label>
                                        <input type="text" value={newTable.location} onChange={e => setNewTable({...newTable, location: e.target.value})} className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-5 text-white font-black text-lg focus:border-primary outline-none transition-colors" placeholder="e.g. Main Dining, Patio, Window" />
                                    </div>
                                </div>
                                <div className="mt-10">
                                    <Button onClick={handleCreate} disabled={!newTable.table_number} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-lg shadow-[0_0_30px_rgba(255,255,255,0.15)] bg-white text-black hover:bg-neutral-200 border-none">
                                        Create Table
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
