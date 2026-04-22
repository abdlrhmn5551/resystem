import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import { Plus, Edit, Trash2, FolderTree, Save, X, Layers } from 'lucide-react';
import { api, type Category } from '../../lib/api';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export function Categories() {
    const { t, direction } = useLanguage();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Category>>({});

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await api.categories.getAll();
            setCategories(data);
        } catch (error) {
            toast.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!editForm.name) return toast.error('Name is required');
        try {
            await api.categories.save(editForm);
            toast.success(editForm.id ? 'Category updated' : 'Category created');
            setIsEditing(null);
            setEditForm({});
            loadCategories();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save category');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t('categories.delete_confirm') || 'Are you sure you want to delete this category?')) return;
        try {
            await api.categories.delete(id);
            toast.success('Category deleted');
            loadCategories();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    return (
        <div className={`space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right' : 'text-left'} pb-20`}>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                            <FolderTree className="w-6 h-6" />
                        </div>
                        <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[10px] font-black uppercase tracking-widest">
                            Catalog Structure
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white font-geist-mono">
                        {t('categories.title') || 'CATEGORIES'} <br />
                        <span className="bg-image-purple bg-clip-text text-transparent italic">{t('categories.management') || 'SYSTEM ARCHITECTURE'}</span>
                    </h1>
                </div>

                {!isEditing && (
                    <Button variant="primary" size="lg" className="h-16 px-10 rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-xs gap-3" onClick={() => {
                        setIsEditing('new');
                        setEditForm({});
                    }}>
                        <Plus className="w-5 h-5" />
                        {t('categories.add') || 'Create Category'}
                    </Button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {isEditing && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="relative"
                    >
                        <Card variant="obsidian" className="border-primary/30 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-purple-500 to-primary animate-pulse" />
                            <CardContent className="p-10">
                                <div className="flex items-center gap-4 mb-10">
                                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                                        <Layers className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black uppercase tracking-tight text-white italic">
                                            {isEditing === 'new' ? t('categories.create') || 'NEW CATEGORY' : t('categories.edit_title') || 'MODIFY ENTITY'}
                                        </h2>
                                        <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Global Taxonomy Definition</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">{t('categories.name_label') || 'CATEGORY NAME'}</label>
                                        <input
                                            type="text"
                                            value={editForm.name || ''}
                                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            className="w-full h-16 px-6 bg-white/5 border border-white/10 rounded-2xl focus:border-primary/50 transition-all font-bold text-white outline-none"
                                            placeholder="Enter high-level label..."
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">{t('categories.desc_label') || 'DESCRIPTION'}</label>
                                        <input
                                            type="text"
                                            value={editForm.description || ''}
                                            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                            className="w-full h-16 px-6 bg-white/5 border border-white/10 rounded-2xl focus:border-primary/50 transition-all font-bold text-white outline-none"
                                            placeholder="Definition of use case..."
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4 mt-10 pt-8 border-t border-white/5">
                                    <Button variant="ghost" onClick={() => setIsEditing(null)} className="h-14 px-8 rounded-2xl border border-white/10 font-black uppercase tracking-widest text-xs">
                                        <X className="w-4 h-4 mr-3" /> {t('manage.cancel') || 'Abort'}
                                    </Button>
                                    <Button variant="primary" onClick={handleSave} className="h-14 px-10 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase tracking-widest text-xs">
                                        <Save className="w-4 h-4 mr-3" /> {isEditing === 'new' ? t('manage.create') || 'Commit Creation' : t('manage.update') || 'Synchronize Changes'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => (
                        <Card key={i} variant="glass" className="h-48 border-white/5 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {categories.map((category, i) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            <Card variant="obsidian" className="group hover:scale-[1.02] transition-all duration-500 border-white/5 hover:border-primary/20 relative overflow-hidden h-full">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                <CardContent className="p-8">
                                    <div className="flex items-start justify-between mb-8">
                                        <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center group-hover:bg-primary group-hover:text-black transition-all duration-500">
                                            <FolderTree className="w-8 h-8" />
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => {
                                                setIsEditing(category.id);
                                                setEditForm(category);
                                            }} className="w-10 h-10 rounded-xl bg-white/5 hover:bg-primary/10 hover:text-primary border border-white/5 transition-all">
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(category.id)} className="w-10 h-10 rounded-xl bg-white/5 hover:bg-rose-500/10 hover:text-rose-500 border border-white/5 transition-all">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-black text-white italic tracking-tight group-hover:text-primary transition-colors uppercase font-geist-mono">{category.name}</h3>
                                        <p className="text-neutral-500 text-xs font-bold leading-relaxed mt-2 uppercase tracking-wider">{category.description || 'No description provided'}</p>
                                    </div>

                                    <div className="mt-8 flex items-center gap-2">
                                        <div className="h-1 flex-1 bg-white/5 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: '100%' }}
                                                className="h-full bg-gradient-to-r from-primary to-purple-500 opacity-30"
                                            />
                                        </div>
                                        <div className="text-[10px] font-black text-neutral-600 uppercase tracking-widest whitespace-nowrap">Active Node</div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}

                    <button
                        onClick={() => { setIsEditing('new'); setEditForm({}); }}
                        className="border-2 border-dashed border-white/10 rounded-[2.5rem] p-8 flex flex-col items-center justify-center gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all group min-h-[250px]"
                    >
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-neutral-700 group-hover:text-primary group-hover:scale-110 transition-all">
                            <Plus className="w-10 h-10" />
                        </div>
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-neutral-700 group-hover:text-white transition-colors italic">INIT_NEW_CATEGORY</span>
                    </button>
                </div>
            )}
        </div>
    );
}
