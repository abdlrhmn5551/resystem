import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import { Input } from '../../components/input';
import { Boxes, Plus, Search, Edit, Trash2, Save, X } from 'lucide-react';
import { api, type Ingredient } from '../../lib/api';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export function Inventory() {
  const { t, direction } = useLanguage();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Ingredient>>({});
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await api.ingredients.getAll();
      setIngredients(data);
    } catch (error) {
      toast.error('Failed to load ingredients');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name || !editForm.unit) {
      return toast.error('Please fill in required fields');
    }
    
    const toastId = toast.loading(editForm.id ? 'Updating...' : 'Creating...');

    try {
      if (editForm.id) {
          await api.ingredients.update(editForm.id, editForm);
      } else {
          await api.ingredients.create(editForm);
      }
      
      toast.success(editForm.id ? 'Ingredient updated' : 'Ingredient created', { id: toastId });
      setIsEditing(null);
      setEditForm({});
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save', { id: toastId });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ingredient?')) return;
    try {
      await api.ingredients.delete(id);
      toast.success('Ingredient deleted');
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const filtered = ingredients.filter(i =>
    i.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center">
              <Boxes className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />
            </div>
            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
              Inventory Management
            </div>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
            {t('nav.inventory') || 'INVENTORY'} <br />
            <span className="bg-image-purple bg-clip-text text-transparent italic">INGREDIENTS</span>
          </h1>
        </div>

        {!isEditing && (
          <Button
            variant="primary"
            size="lg"
            className="h-16 lg:h-20 px-8 lg:px-12 rounded-xl lg:rounded-[1.5rem] shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-4 group italic w-full xl:w-auto shrink-0"
            onClick={() => {
              setIsEditing('new');
              setEditForm({ current_stock: 0, min_stock_level: 0 });
            }}
          >
            <Plus className="w-5 h-5 lg:w-6 lg:h-6 group-hover:rotate-90 transition-transform" />
            ADD INGREDIENT
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card variant="obsidian" className="border-white/5 bg-white/[0.02]">
              <form onSubmit={handleSave}>
              <CardContent className="p-6 md:p-10 lg:p-14 space-y-6">
                <div className="flex items-center justify-between mb-8">
                  <div className="text-start">
                    <h2 className="text-2xl font-black uppercase tracking-tighter text-white font-geist-mono">
                      {isEditing === 'new' ? 'Create' : 'Edit'} <span className="italic text-neutral-600">Ingredient</span>
                    </h2>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setIsEditing(null)} className="w-10 h-10 border border-white/5">
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600">Name</label>
                    <Input
                      required
                      value={editForm.name || ''}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      placeholder="e.g. Flour"
                      className="h-14 text-lg font-bold"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600">Unit</label>
                    <Input
                      required
                      value={editForm.unit || ''}
                      onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                      placeholder="e.g. kg, ml, piece"
                      className="h-14 text-lg font-bold"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600">Current Stock</label>
                    <Input
                      type="number"
                      required
                      value={editForm.current_stock ?? ''}
                      onChange={(e) => setEditForm({ ...editForm, current_stock: Number(e.target.value) })}
                      className="h-14 text-lg font-bold tabular-nums"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-600">Min Stock Alert</label>
                    <Input
                      type="number"
                      required
                      value={editForm.min_stock_level ?? ''}
                      onChange={(e) => setEditForm({ ...editForm, min_stock_level: Number(e.target.value) })}
                      className="h-14 text-lg font-bold tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-6 border-t border-white/5">
                  <Button type="button" variant="ghost" onClick={() => setIsEditing(null)}>Cancel</Button>
                  <Button type="submit" variant="primary">
                    <Save className="w-4 h-4 mr-2" /> Save Ingredient
                  </Button>
                </div>
              </CardContent>
              </form>
            </Card>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
              <input
                type="text"
                placeholder="Search ingredients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-14 pl-16 pr-6 bg-white/[0.02] border border-white/10 rounded-2xl text-white outline-none focus:border-primary/50 transition-colors font-bold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map(ing => (
                <Card key={ing.id} variant="obsidian" className="border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{ing.name}</h3>
                        <p className="text-xs font-black uppercase tracking-widest text-neutral-500">{ing.unit}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setIsEditing(ing.id); setEditForm(ing); }} className="p-2 text-neutral-500 hover:text-white transition-colors bg-white/5 rounded-lg">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(ing.id!)} className="p-2 text-rose-500/70 hover:text-rose-500 hover:bg-rose-500/10 transition-colors bg-white/5 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-neutral-500">Current Stock</span>
                        <span className={`font-bold tabular-nums ${ing.current_stock <= ing.min_stock_level ? 'text-rose-500' : 'text-primary'}`}>
                          {ing.current_stock}
                        </span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${ing.current_stock <= ing.min_stock_level ? 'bg-rose-500' : 'bg-primary'}`} 
                          style={{ width: `${Math.min(100, (ing.current_stock / (ing.min_stock_level * 3)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
