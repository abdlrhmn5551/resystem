import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Badge } from '../../components/badge';
import { Button } from '../../components/button';
import { Search, Plus, Edit, Trash2, Save, X, Image as ImageIcon, Layers, Package, LayoutGrid, List, Check } from 'lucide-react';
import { api, type Product, type Category, type Ingredient } from '../../lib/api';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../components/ui/alert-dialog";
import { motion, AnimatePresence } from 'framer-motion';

export function Products() {
  const { t, direction } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [availableIngredients, setAvailableIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [newIngredientId, setNewIngredientId] = useState('');
  const [newIngredientQty, setNewIngredientQty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, categoriesData, ingredientsData] = await Promise.all([
        api.products.getAll(),
        api.categories.getAll(),
        api.ingredients.getAll(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setAvailableIngredients(ingredientsData);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editForm.name || !editForm.price || !editForm.category_id) {
      return toast.error('Please fill in all required fields');
    }
    
    const toastId = toast.loading(editForm.id ? 'Updating product...' : 'Creating product...');

    try {
      let imageUrl = editForm.image;
      if (selectedImage) {
          const uploadRes = await api.products.uploadImage(selectedImage);
          imageUrl = uploadRes.url;
      }

      let galleryUrls = editForm.gallery || [];
      if (galleryImages.length > 0) {
          const uploadPromises = galleryImages.map(file => api.products.uploadImage(file));
          const uploadResults = await Promise.all(uploadPromises);
          galleryUrls = [...galleryUrls, ...uploadResults.map(res => res.url)];
      }

      await api.products.save({
        ...editForm,
        image: imageUrl,
        gallery: galleryUrls,
        stock: Number(editForm.stock) || 0,
        price: Number(editForm.price) || 0,
        is_available: (editForm.status || 'active') === 'active',
      } as any);
      
      toast.success(editForm.id ? 'Product updated' : 'Product created', { id: toastId });
      setIsEditing(null);
      setEditForm({});
      setSelectedImage(null);
      setGalleryImages([]);
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save product', { id: toastId });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.products.delete(id);
      toast.success('Product deleted');
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`space-y-6 md:space-y-10 transition-all duration-300 animate-in fade-in duration-700 ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'} pb-24`}>
      {/* Header Section */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 lg:gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/10 rounded-[1rem] lg:rounded-2xl flex items-center justify-center">
              <Package className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />
            </div>
            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-neutral-400 text-[8px] lg:text-[10px] font-black uppercase tracking-widest">
              Inventory Management
            </div>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] text-white font-geist-mono">
            {t('products.title') || 'PRODUCTS'} <br />
            <span className="bg-image-purple bg-clip-text text-transparent italic">{t('products.catalog') || 'CATALOG'}</span>
          </h1>
        </div>

        {!isEditing && (
          <Button
            variant="primary"
            size="lg"
            className="h-16 lg:h-20 px-8 lg:px-12 rounded-xl lg:rounded-[1.5rem] shadow-2xl shadow-primary/20 font-black uppercase tracking-widest text-[10px] lg:text-xs gap-4 group italic w-full xl:w-auto shrink-0"
            onClick={() => {
              setIsEditing('new');
              setEditForm({ status: 'active' });
            }}
          >
            <Plus className="w-5 h-5 lg:w-6 lg:h-6 group-hover:rotate-90 transition-transform" />
            {t('products.add') || 'ADD NEW PRODUCT'}
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-20"
          >
            <Card variant="obsidian" className="overflow-visible border-white/5 bg-white/[0.02]">
              <CardContent className="p-6 md:p-10 lg:p-14">
                <div className="flex items-center justify-between mb-8 lg:mb-12">
                  <div className="text-start">
                    <p className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2 italic">Product Details</p>
                    <h2 className="text-2xl lg:text-3xl font-black uppercase tracking-tighter text-white font-geist-mono leading-none">
                      {isEditing === 'new' ? 'Create New' : 'Edit Existing'} <span className="italic text-neutral-600">Product</span>
                    </h2>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => { setIsEditing(null); setSelectedImage(null); setGalleryImages([]); }} className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl border border-white/5 hover:bg-white/5">
                    <X className="w-5 h-5 lg:w-6 lg:h-6" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
                  <div className="lg:col-span-2 space-y-6 lg:space-y-8">
                    <div className="space-y-3">
                      <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Product Name</label>
                      <input
                        type="text"
                        value={editForm.name || ''}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full h-14 lg:h-18 px-6 bg-black/40 border-2 border-transparent rounded-xl lg:rounded-2xl text-lg lg:text-xl font-bold text-white focus:border-primary/50 transition-all outline-none placeholder:text-neutral-800 italic"
                        placeholder="e.g. Signature Truffle Pasta"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
                      <div className="space-y-3">
                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Category</label>
                        <div className="relative">
                          <select
                            value={editForm.category_id || ''}
                            onChange={(e) => setEditForm({ ...editForm, category_id: e.target.value })}
                            className="w-full h-14 lg:h-18 px-6 bg-black/40 border-2 border-transparent rounded-xl lg:rounded-2xl text-base lg:text-lg font-bold text-white focus:border-primary/50 transition-all outline-none appearance-none cursor-pointer italic"
                          >
                            <option value="">Select Category</option>
                            {categories.map(c => <option key={c.id} value={c.id} className="bg-neutral-900">{c.name}</option>)}
                          </select>
                          <Layers className={`absolute ${direction === 'rtl' ? 'left-6' : 'right-6'} top-1/2 -translate-y-1/2 w-4 h-4 lg:w-5 lg:h-5 text-neutral-700 pointer-events-none`} />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Status</label>
                        <div className="flex bg-black/40 border-2 border-transparent p-1.5 rounded-xl lg:rounded-2xl h-14 lg:h-18">
                          <button
                            onClick={() => setEditForm({ ...editForm, status: 'active' })}
                            className={`flex-1 rounded-lg lg:rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all italic ${editForm.status === 'active' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-neutral-700 hover:text-neutral-400'}`}
                          >
                            Active
                          </button>
                          <button
                            onClick={() => setEditForm({ ...editForm, status: 'inactive' })}
                            className={`flex-1 rounded-lg lg:rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all italic ${editForm.status === 'inactive' ? 'bg-rose-600 text-white shadow-lg' : 'text-neutral-700 hover:text-neutral-400'}`}
                          >
                            Inactive
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6 lg:space-y-8">
                    <div className="space-y-3">
                      <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Product Photo</label>
                      <div className="relative flex flex-col items-center justify-center w-full h-40 lg:h-48 border-2 border-dashed border-white/10 rounded-xl lg:rounded-2xl bg-black/40 hover:bg-black/60 transition-colors overflow-hidden group">
                         {selectedImage || editForm.image ? (
                             <img src={selectedImage ? URL.createObjectURL(selectedImage) : editForm.image} alt="Preview" className="w-full h-full object-cover" />
                         ) : (
                             <div className="flex flex-col items-center text-neutral-600 group-hover:text-primary transition-colors">
                                 <ImageIcon className="w-8 h-8 lg:w-10 lg:h-10 mb-2" />
                                 <span className="text-[10px] font-black uppercase tracking-widest italic">Upload Photo</span>
                             </div>
                         )}
                         <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => {
                             if (e.target.files && e.target.files[0]) {
                                 setSelectedImage(e.target.files[0]);
                             }
                         }} />
                      </div>
                    </div>
                    <div className="space-y-3 mt-6">
                      <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Gallery Photos</label>
                      <div className="grid grid-cols-3 gap-3">
                         {editForm.gallery?.map((url, idx) => (
                             <div key={`exist-${idx}`} className="relative aspect-square rounded-xl overflow-hidden group border border-white/10 bg-black/40">
                                 <img src={url} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                                 <button type="button" onClick={() => {
                                     const newGallery = [...(editForm.gallery || [])];
                                     newGallery.splice(idx, 1);
                                     setEditForm({...editForm, gallery: newGallery});
                                 }} className="absolute top-1 right-1 bg-black/60 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500">
                                     <X className="w-3 h-3 text-white" />
                                 </button>
                             </div>
                         ))}
                         {galleryImages.map((file, idx) => (
                             <div key={`new-${idx}`} className="relative aspect-square rounded-xl overflow-hidden group border border-primary/30 bg-black/40">
                                 <img src={URL.createObjectURL(file)} alt={`New Gallery ${idx}`} className="w-full h-full object-cover opacity-80" />
                                 <button type="button" onClick={() => {
                                     const newFiles = [...galleryImages];
                                     newFiles.splice(idx, 1);
                                     setGalleryImages(newFiles);
                                 }} className="absolute top-1 right-1 bg-black/60 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500">
                                     <X className="w-3 h-3 text-white" />
                                 </button>
                             </div>
                         ))}
                         <div className="relative flex flex-col items-center justify-center aspect-square border-2 border-dashed border-white/10 rounded-xl bg-black/40 hover:bg-black/60 transition-colors group">
                             <Plus className="w-6 h-6 text-neutral-600 group-hover:text-primary transition-colors" />
                             <input type="file" accept="image/*" multiple className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => {
                                 if (e.target.files && e.target.files.length > 0) {
                                     setGalleryImages([...galleryImages, ...Array.from(e.target.files)]);
                                 }
                             }} />
                         </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Price (USD)</label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          value={editForm.price || ''}
                          onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })}
                          className="w-full h-14 lg:h-18 px-6 bg-black/40 border-2 border-transparent rounded-xl lg:rounded-2xl text-xl lg:text-2xl font-black text-white focus:border-primary/50 transition-all outline-none tabular-nums italic"
                          placeholder="0.00"
                        />
                        <div className={`absolute ${direction === 'rtl' ? 'left-6' : 'right-6'} top-1/2 -translate-y-1/2 text-primary font-black text-xl lg:text-2xl`}>$</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-neutral-600 ml-1">Available Stock</label>
                      <input
                        type="number"
                        value={editForm.stock || ''}
                        onChange={(e) => setEditForm({ ...editForm, stock: Number(e.target.value) })}
                        className="w-full h-14 lg:h-18 px-6 bg-black/40 border-2 border-transparent rounded-xl lg:rounded-2xl text-lg lg:text-xl font-bold text-white focus:border-primary/50 transition-all outline-none tabular-nums italic"
                        placeholder="99"
                      />
                    </div>
                    
                    {/* Base Ingredients / Recipe Section */}
                    <div className="space-y-4 pt-4 border-t border-white/10">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Base Ingredients / Recipe</label>
                      </div>
                      
                      {/* Current Ingredients List */}
                      <div className="space-y-2">
                        {editForm.ingredients?.map((ing, idx) => {
                          const fullIng = availableIngredients.find(i => i.id === ing.id);
                          return (
                            <div key={idx} className="flex items-center justify-between bg-black/30 border border-white/5 p-3 rounded-xl group">
                              <div>
                                <div className="text-sm font-bold text-white">{fullIng?.name || 'Unknown Ingredient'}</div>
                                <div className="text-[10px] text-neutral-500 uppercase tracking-widest">{ing.quantity_used} {fullIng?.unit}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const newIngs = [...(editForm.ingredients || [])];
                                  newIngs.splice(idx, 1);
                                  setEditForm({ ...editForm, ingredients: newIngs });
                                }}
                                className="text-neutral-600 hover:text-rose-500 transition-colors p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Add New Ingredient */}
                      <div className="flex items-end gap-2">
                        <div className="flex-1 space-y-2">
                          <label className="text-[8px] font-black uppercase tracking-widest text-neutral-600">Select Base Ingredient</label>
                          <select
                            value={newIngredientId}
                            onChange={(e) => setNewIngredientId(e.target.value)}
                            className="w-full h-12 px-4 bg-black/40 border-2 border-transparent rounded-xl text-sm font-bold text-white focus:border-primary/50 outline-none"
                          >
                            <option value="">Select...</option>
                            {availableIngredients.filter(ai => !editForm.ingredients?.some(ei => ei.id === ai.id)).map(ing => (
                              <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit})</option>
                            ))}
                          </select>
                        </div>
                        <div className="w-24 space-y-2">
                          <label className="text-[8px] font-black uppercase tracking-widest text-neutral-600">Qty</label>
                          <input
                            type="number"
                            value={newIngredientQty}
                            onChange={(e) => setNewIngredientQty(e.target.value)}
                            className="w-full h-12 px-3 bg-black/40 border-2 border-transparent rounded-xl text-sm font-bold text-white focus:border-primary/50 outline-none tabular-nums"
                            placeholder="0"
                          />
                        </div>
                        <Button
                          type="button"
                          onClick={() => {
                            if (newIngredientId && newIngredientQty) {
                              setEditForm({
                                ...editForm,
                                ingredients: [
                                  ...(editForm.ingredients || []),
                                  { id: newIngredientId, quantity_used: Number(newIngredientQty) } as Ingredient
                                ]
                              });
                              setNewIngredientId('');
                              setNewIngredientQty('');
                            }
                          }}
                          className="h-12 w-12 flex items-center justify-center rounded-xl bg-primary/20 text-primary hover:bg-primary hover:text-black transition-colors shrink-0"
                        >
                          <Plus className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Modifiers & Customization Groups */}
                  <div className="mt-8 space-y-4 pt-8 border-t border-dashed border-white/10 w-full lg:col-span-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-black uppercase text-white tracking-widest">Modifiers & Options</h4>
                        <p className="text-[10px] font-bold text-neutral-500">Create customizable choices for this product</p>
                      </div>
                      <Button 
                         type="button" 
                         onClick={() => {
                             const newGroups = [...(editForm.optionGroups || [])];
                             newGroups.push({ id: `group-${Date.now()}`, name: '', required: false, multiSelect: true, options: [] });
                             setEditForm({ ...editForm, optionGroups: newGroups });
                         }}
                         className="h-10 px-4 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-black transition-colors text-[10px] font-black uppercase tracking-widest"
                      >
                          <Plus className="w-4 h-4 mr-2" /> Add Group
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                      {editForm.optionGroups?.map((group, groupIdx) => (
                         <div key={group.id} className="bg-black/40 border border-white/5 hover:border-white/10 transition-colors rounded-3xl p-5 lg:p-6 space-y-6">
                            {/* Group Header */}
                            <div className="flex flex-col lg:flex-row lg:items-end gap-4 lg:gap-6">
                               <div className="flex-1 relative">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-primary absolute -top-2 left-4 bg-[#0A0A0A] px-2">Group Name</label>
                                  <input 
                                     type="text" 
                                     value={group.name} 
                                     onChange={(e) => {
                                         const newGroups = [...(editForm.optionGroups || [])];
                                         newGroups[groupIdx].name = e.target.value;
                                         setEditForm({ ...editForm, optionGroups: newGroups });
                                     }}
                                     className="w-full h-14 px-5 bg-transparent border border-white/20 rounded-2xl text-lg font-black text-white focus:border-primary outline-none transition-colors italic"
                                     placeholder="e.g. Choose Size, Extra Toppings"
                                  />
                               </div>
                               <div className="flex items-center gap-6 bg-white/5 h-14 px-6 rounded-2xl border border-white/5">
                                   <label className="flex items-center gap-3 cursor-pointer group">
                                       <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${group.required ? 'bg-primary' : 'bg-black/50 border border-white/20 group-hover:border-primary/50'}`}>
                                           {group.required && <Check className="w-3 h-3 text-black font-bold" />}
                                       </div>
                                       <input type="checkbox" className="hidden" checked={group.required} onChange={(e) => {
                                           const newGroups = [...(editForm.optionGroups || [])];
                                           newGroups[groupIdx].required = e.target.checked;
                                           setEditForm({ ...editForm, optionGroups: newGroups });
                                       }} />
                                       <span className="text-xs font-black text-white uppercase tracking-widest">Required</span>
                                   </label>
                                   <label className="flex items-center gap-3 cursor-pointer group">
                                       <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${group.multiSelect ? 'bg-primary' : 'bg-black/50 border border-white/20 group-hover:border-primary/50'}`}>
                                           {group.multiSelect && <Check className="w-3 h-3 text-black font-bold" />}
                                       </div>
                                       <input type="checkbox" className="hidden" checked={group.multiSelect} onChange={(e) => {
                                           const newGroups = [...(editForm.optionGroups || [])];
                                           newGroups[groupIdx].multiSelect = e.target.checked;
                                           setEditForm({ ...editForm, optionGroups: newGroups });
                                       }} />
                                       <span className="text-xs font-black text-white uppercase tracking-widest">Multi Select</span>
                                   </label>
                               </div>
                               <button type="button" onClick={() => {
                                   const newGroups = [...(editForm.optionGroups || [])];
                                   newGroups.splice(groupIdx, 1);
                                   setEditForm({ ...editForm, optionGroups: newGroups });
                               }} className="w-14 h-14 flex items-center justify-center bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl transition-all border border-rose-500/20 shrink-0">
                                   <Trash2 className="w-5 h-5" />
                               </button>
                            </div>

                            {/* Options List */}
                            <div className="space-y-3 lg:pl-6 lg:border-l-2 lg:border-white/5">
                               {group.options.map((opt, optIdx) => (
                                   <div key={opt.id} className="flex flex-col sm:flex-row gap-3 items-center bg-white/[0.03] hover:bg-white/[0.05] transition-colors p-2 pr-4 rounded-2xl border border-white/5">
                                       <div className="w-full sm:w-12 h-12 flex items-center justify-center bg-black/30 rounded-xl text-neutral-500 shrink-0 border border-white/5">
                                           <Layers className="w-4 h-4" />
                                       </div>
                                       <div className="w-full sm:flex-1 relative">
                                           <input type="text" value={opt.name} onChange={(e) => {
                                               const newGroups = [...(editForm.optionGroups || [])];
                                               newGroups[groupIdx].options[optIdx].name = e.target.value;
                                               setEditForm({ ...editForm, optionGroups: newGroups });
                                           }} className="w-full h-12 px-4 bg-black/40 border border-white/10 rounded-xl text-sm font-bold text-white focus:border-primary outline-none" placeholder="Option Name (e.g. Large)" />
                                       </div>
                                       <div className="w-full sm:w-32 relative">
                                           <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold text-sm">+</span>
                                           <input type="number" value={opt.priceModifier} onChange={(e) => {
                                               const newGroups = [...(editForm.optionGroups || [])];
                                               newGroups[groupIdx].options[optIdx].priceModifier = Number(e.target.value);
                                               setEditForm({ ...editForm, optionGroups: newGroups });
                                           }} className="w-full h-12 pl-8 pr-4 bg-black/40 border border-white/10 rounded-xl text-sm font-bold text-white focus:border-primary outline-none tabular-nums" placeholder="0.00" />
                                       </div>
                                       <div className="w-full sm:w-64 relative">
                                          <select value={opt.ingredient_id || ''} onChange={(e) => {
                                               const newGroups = [...(editForm.optionGroups || [])];
                                               newGroups[groupIdx].options[optIdx].ingredient_id = e.target.value;
                                               if (e.target.value && !newGroups[groupIdx].options[optIdx].name) {
                                                   const ing = availableIngredients.find(i => i.id === e.target.value);
                                                   if (ing) newGroups[groupIdx].options[optIdx].name = ing.name;
                                               }
                                               setEditForm({ ...editForm, optionGroups: newGroups });
                                          }} className="w-full h-12 px-4 bg-black/40 border border-white/10 rounded-xl text-xs font-bold text-white focus:border-primary outline-none appearance-none">
                                              <option value="">No Inventory Link</option>
                                              {availableIngredients.map(ing => (
                                                  <option key={ing.id} value={ing.id}>Link to: {ing.name}</option>
                                              ))}
                                          </select>
                                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500">▼</div>
                                       </div>
                                       <button type="button" onClick={() => {
                                           const newGroups = [...(editForm.optionGroups || [])];
                                           newGroups[groupIdx].options.splice(optIdx, 1);
                                           setEditForm({ ...editForm, optionGroups: newGroups });
                                       }} className="w-full sm:w-12 h-12 flex items-center justify-center text-neutral-500 hover:bg-rose-500/20 hover:text-rose-500 rounded-xl transition-colors border border-transparent hover:border-rose-500/20">
                                           <X className="w-4 h-4" />
                                       </button>
                                   </div>
                               ))}
                               <Button type="button" variant="outline" onClick={() => {
                                   const newGroups = [...(editForm.optionGroups || [])];
                                   newGroups[groupIdx].options.push({ id: `opt-${Date.now()}`, name: '', priceModifier: 0 });
                                   setEditForm({ ...editForm, optionGroups: newGroups });
                               }} className="h-12 w-full border-dashed border-2 border-white/10 text-neutral-400 hover:border-primary/50 hover:text-primary transition-all rounded-2xl font-bold text-[10px] uppercase tracking-widest bg-black/20">
                                   + Add Option to {group.name || 'Group'}
                               </Button>
                            </div>
                         </div>
                      ))}
                    </div>
                </div>
                </div>

                <div className="mt-10 lg:mt-16 flex flex-col sm:flex-row items-center justify-end gap-4 lg:gap-6 pt-8 lg:pt-10 border-t border-dashed border-white/10">
                  <Button variant="ghost" size="lg" onClick={() => { setIsEditing(null); setSelectedImage(null); setGalleryImages([]); }} className="w-full sm:w-auto px-10 h-14 lg:h-16 rounded-xl lg:rounded-2xl font-black uppercase tracking-widest text-[10px] text-neutral-500 hover:text-white transition-all">
                    {t('manage.cancel') || 'CANCEL'}
                  </Button>
                  <Button variant="primary" size="lg" onClick={handleSave} className="w-full sm:w-auto h-14 lg:h-16 px-10 lg:px-12 rounded-xl lg:rounded-2xl font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 shadow-2xl shadow-primary/20 italic">
                    <Save className="w-5 h-5" />
                    {isEditing === 'new' ? 'CREATE PRODUCT' : 'UPDATE PRODUCT'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6 md:space-y-10"
          >
            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6">
              <div className="flex-1 relative w-full group">
                <Search className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-5 h-5 lg:w-6 lg:h-6 text-neutral-800 group-focus-within:text-primary transition-colors`} />
                <input
                  type="text"
                  placeholder="Quick search by name or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full h-14 lg:h-20 ${direction === 'rtl' ? 'pr-14 lg:pr-18 pl-8' : 'pl-14 lg:pl-18 pr-8'} bg-white/[0.02] border border-white/10 rounded-xl lg:rounded-[2.5rem] text-sm lg:text-lg font-bold text-white focus:border-primary/30 focus:bg-white/[0.04] transition-all outline-none placeholder:text-neutral-800 italic`}
                />
              </div>

              <div className="bg-white/5 border border-white/10 p-1.5 lg:p-2 rounded-xl lg:rounded-[1.75rem] flex items-center gap-2 self-end lg:self-auto shrink-0">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`w-10 h-10 lg:w-14 lg:h-14 rounded-lg lg:rounded-2xl flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-primary text-black shadow-xl shadow-primary/20 rotate-0' : 'text-neutral-700 hover:text-white hover:bg-white/5'}`}
                >
                  <LayoutGrid className="w-5 h-5 lg:w-6 lg:h-6" />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`w-10 h-10 lg:w-14 lg:h-14 rounded-lg lg:rounded-2xl flex items-center justify-center transition-all ${viewMode === 'table' ? 'bg-primary text-black shadow-xl shadow-primary/20' : 'text-neutral-700 hover:text-white hover:bg-white/5'}`}
                >
                  <List className="w-5 h-5 lg:w-6 lg:h-6" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-[400px] lg:h-[450px] bg-white/[0.02] rounded-3xl lg:rounded-[2.5rem] animate-pulse relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-20 lg:py-32 text-center">
                <div className="w-24 h-24 lg:w-32 lg:h-32 bg-white/5 rounded-[2rem] lg:rounded-[3rem] border border-dashed border-white/10 flex items-center justify-center mx-auto mb-8 text-neutral-800">
                  <Search className="w-10 h-10 lg:w-12 lg:h-12" />
                </div>
                <h3 className="text-xl lg:text-2xl font-black uppercase tracking-tight text-white mb-2 italic">Null Payload</h3>
                <p className="text-neutral-600 font-bold max-w-xs mx-auto text-sm">Target inventory index returned zero matching nodes.</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredProducts.map((product, i) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card variant="obsidian" hover className="h-[420px] lg:h-[460px] flex flex-col group overflow-visible border-white/5 bg-white/[0.02]">
                      <CardContent className="p-6 lg:p-8 flex-1 flex flex-col text-start">
                        <div className="aspect-[4/3] w-full rounded-2xl bg-neutral-900 border border-white/5 relative overflow-hidden flex items-center justify-center mb-6">
                          {product.image ? (
                              <img src={product.image} alt={product.name} className="w-full h-full object-cover transform transition-transform group-hover:scale-110 duration-700" />
                          ) : (
                              <ImageIcon className="w-10 lg:w-12 h-10 lg:h-12 text-neutral-800 transform transition-transform group-hover:scale-125 group-hover:rotate-6 duration-700" />
                          )}
                          <div className={`absolute top-4 ${direction === 'rtl' ? 'left-4' : 'right-4'}`}>
                            <Badge variant={product.status === 'active' || product.is_available ? 'success' : 'danger'} className="text-[8px] lg:text-[10px] font-black italic shadow-lg">
                              {(product.status || (product.is_available ? 'active' : 'inactive'))?.toUpperCase() || 'UNKNOWN'}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex justify-between items-start gap-3 mb-4">
                          <div className="min-w-0">
                            <h3 className="text-lg lg:text-2xl font-black tracking-tight text-white line-clamp-1 mb-1 group-hover:text-primary transition-colors font-geist-mono italic uppercase">{product.name}</h3>
                            <div className="inline-flex items-center gap-2 px-2 py-0.5 bg-white/5 rounded border border-white/10 text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-neutral-600 italic">
                              {product.category}
                            </div>
                          </div>
                          <div className="text-xl lg:text-2xl font-black text-white italic tabular-nums font-geist-mono">${product.price.toFixed(2)}</div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-dashed border-white/10 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[8px] lg:text-[9px] font-black text-neutral-700 uppercase tracking-widest mb-1 italic">Stock Inventory</span>
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full ${product.stock > 10 ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                              <span className={`text-xs lg:text-sm font-black tabular-nums font-geist-mono ${product.stock > 10 ? 'text-neutral-400' : 'text-rose-500'}`}>{product.stock} Units</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setIsEditing(product.id);
                                setEditForm(product);
                              }}
                              className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-white/5 border border-white/5 hover:border-primary/50 text-neutral-600 hover:text-primary transition-all"
                            >
                              <Edit className="w-4 h-4 lg:w-5 lg:h-5" />
                            </Button>

                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-white/5 border border-white/5 hover:border-rose-500/50 text-neutral-600 hover:text-rose-500 transition-all"
                                >
                                  <Trash2 className="w-4 h-4 lg:w-5 lg:h-5" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-neutral-900 border border-white/10 rounded-2xl lg:rounded-3xl p-6 lg:p-8">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-xl lg:text-2xl font-black tracking-tight text-white uppercase italic font-geist-mono">Core Termination</AlertDialogTitle>
                                  <AlertDialogDescription className="text-neutral-500 font-bold text-sm lg:text-base">
                                    Are you sure? This will permanently purge <span className="text-primary italic">"{product.name}"</span> from the master inventory index.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="mt-8 flex-col sm:flex-row gap-3">
                                  <AlertDialogCancel className="bg-white/5 border-none text-white rounded-xl lg:rounded-2xl h-12 lg:h-14 font-black px-8 text-[10px] tracking-widest order-2 sm:order-1">ABORT</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(product.id)}
                                    className="bg-rose-600 hover:bg-rose-700 text-white border-none rounded-xl lg:rounded-2xl h-12 lg:h-14 font-black px-8 text-[10px] tracking-widest order-1 sm:order-2"
                                  >
                                    PURGE DATA
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card variant="obsidian" className="overflow-hidden border-white/5 bg-white/[0.02] rounded-2xl lg:rounded-[2.5rem]">
                <CardContent className="p-0">
                  <div className="overflow-x-auto no-scrollbar">
                    <table className={`w-full ${direction === 'rtl' ? 'text-right' : 'text-left'} min-w-[800px]`}>
                      <thead className="bg-white/5">
                        <tr>
                          <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Product Identifier</th>
                          <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Domain</th>
                          <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Yield</th>
                          <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Inventory</th>
                          <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic">Protocol</th>
                          <th className="py-6 px-8 text-[9px] lg:text-[10px] font-black text-neutral-700 uppercase tracking-[0.2em] italic text-center">Nodes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredProducts.map((product) => (
                          <tr key={product.id} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="py-6 px-8">
                              <div className="flex items-center gap-5">
                                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-neutral-900 border border-white/5 flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform group-hover:border-primary/20">
                                  🍱
                                </div>
                                <div className="font-black text-base lg:text-lg tracking-tight text-white group-hover:text-primary transition-colors font-geist-mono italic uppercase whitespace-nowrap">{product.name}</div>
                              </div>
                            </td>
                            <td className="py-6 px-8">
                              <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-lg text-[9px] lg:text-[10px] font-black uppercase tracking-widest italic">
                                {product.category}
                              </span>
                            </td>
                            <td className="py-6 px-8 italic font-black text-lg lg:text-xl text-white tabular-nums font-geist-mono whitespace-nowrap">${product.price.toFixed(2)}</td>
                            <td className="py-6 px-8">
                              <div className="flex items-center gap-3 whitespace-nowrap">
                                <div className={`w-1.5 h-1.5 rounded-full ${product.stock > 10 ? 'bg-emerald-500' : 'bg-rose-500 animate-bounce'}`} />
                                <span className="font-black text-xs lg:text-sm text-neutral-500 tabular-nums font-geist-mono">{product.stock} units</span>
                              </div>
                            </td>
                            <td className="py-6 px-8">
                              <Badge variant={product.status === 'active' || product.is_available ? 'success' : 'danger'} className="italic">
                                {(product.status || (product.is_available ? 'active' : 'inactive'))?.toUpperCase() || 'UNKNOWN'}
                              </Badge>
                            </td>
                            <td className="py-6 px-8">
                              <div className="flex items-center justify-center gap-3">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setIsEditing(product.id);
                                    setEditForm(product);
                                  }}
                                  className="w-9 h-9 lg:w-10 lg:h-10 rounded-lg bg-white/5 border border-white/5 hover:text-primary transition-all"
                                >
                                  <Edit className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="w-9 h-9 lg:w-10 lg:h-10 rounded-lg bg-white/5 border border-white/5 hover:text-rose-500 transition-all"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="bg-neutral-900 border border-white/10 rounded-2xl p-8">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="text-xl font-black text-white italic">Confirm Termination</AlertDialogTitle>
                                      <AlertDialogDescription className="text-neutral-500 font-bold">
                                        Delete node "{product.name}"?
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter className="mt-8 gap-3">
                                      <AlertDialogCancel className="bg-white/5 border-none text-white rounded-xl h-12 font-black px-6 text-[10px]">CANCEL</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDelete(product.id)}
                                        className="bg-rose-600 hover:bg-rose-700 text-white border-none rounded-xl h-12 font-black px-6 text-[10px]"
                                      >
                                        TERMINATE
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

