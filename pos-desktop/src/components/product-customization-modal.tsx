import { useState, useMemo, useEffect } from 'react';
import { type Product, type OptionGroup, type Option } from '../lib/api';
import { X, Check } from 'lucide-react';

interface ProductCustomizationModalProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    onAddToCart: (product: Product, selectedOptions: Record<string, Option[]>, calculatedPrice: number, notes: string) => void;
    direction: 'ltr' | 'rtl';
    t: (key: string) => string;
}

export function ProductCustomizationModal({ product, isOpen, onClose, onAddToCart, direction, t }: ProductCustomizationModalProps) {
    // Store selected options categorized by group ID
    const [selectedOptions, setSelectedOptions] = useState<Record<string, Option[]>>({});
    const [notes, setNotes] = useState('');

    // Reset selections when product changes
    useEffect(() => {
        if (product) {
            const initialSelections: Record<string, Option[]> = {};

            // Auto-select first option for required single-select groups
            product.optionGroups?.forEach(group => {
                if (group.required && !group.multiSelect && group.options.length > 0) {
                    initialSelections[group.id] = [group.options[0]];
                }
            });
            setSelectedOptions(initialSelections);
            setNotes('');
        }
    }, [product]);

    const handleOptionToggle = (group: OptionGroup, option: Option) => {
        setSelectedOptions(prev => {
            const currentGroupSelections = prev[group.id] || [];

            if (group.multiSelect) {
                // Toggle inclusion
                const isSelected = currentGroupSelections.some(o => o.id === option.id);
                if (isSelected) {
                    return { ...prev, [group.id]: currentGroupSelections.filter(o => o.id !== option.id) };
                } else {
                    return { ...prev, [group.id]: [...currentGroupSelections, option] };
                }
            } else {
                // Single select replacing
                // If it's not required and already selected, we can unselect it? 
                // Typically Radio buttons don't unselect, but let's allow it if it's optional.
                const isSelected = currentGroupSelections.length > 0 && currentGroupSelections[0].id === option.id;
                if (!group.required && isSelected) {
                    return { ...prev, [group.id]: [] };
                }
                return { ...prev, [group.id]: [option] };
            }
        });
    };

    const calculatedPrice = useMemo(() => {
        if (!product) return 0;

        // 1. Calculate Base Price with Discount
        let basePrice = product.price;
        if (product.discount) {
            if (product.discount.type === 'percentage') {
                basePrice = basePrice * (1 - (product.discount.value / 100));
            } else if (product.discount.type === 'fixed') {
                basePrice = Math.max(0, basePrice - product.discount.value);
            }
        }

        // 2. Add Modifiers
        let modifiersTotal = 0;
        Object.values(selectedOptions).forEach(options => {
            options.forEach(opt => {
                modifiersTotal += opt.priceModifier;
            });
        });

        return basePrice + modifiersTotal;
    }, [product, selectedOptions]);

    const isFormValid = useMemo(() => {
        if (!product?.optionGroups) return true;
        // Check if every required group has at least one selection
        return product.optionGroups.every(group => {
            if (!group.required) return true;
            return selectedOptions[group.id] && selectedOptions[group.id].length > 0;
        });
    }, [product, selectedOptions]);

    const handleAddToCart = () => {
        if (product && isFormValid) {
            onAddToCart(product, selectedOptions, calculatedPrice, notes);
            onClose();
        }
    };

    if (!isOpen || !product) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-6 animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div 
                className={`relative w-full max-w-3xl bg-[#0A0A0A] rounded-[2.5rem] shadow-[0_0_80px_rgba(255,122,0,0.15)] overflow-hidden flex flex-col max-h-[90vh] border border-white/10 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}
            >
                {/* Header Background Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[200px] bg-gradient-to-b from-primary/20 via-purple-500/10 to-transparent blur-3xl pointer-events-none" />

                {/* Header */}
                <div className="p-8 pb-6 border-b border-white/5 relative z-10">
                    <button onClick={onClose} className={`absolute top-8 ${direction === 'rtl' ? 'left-8' : 'right-8'} rounded-2xl w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-500 transition-colors border border-white/5 hover:border-rose-500/30`}>
                        <X className="w-6 h-6" />
                    </button>

                    <div className="pr-16">
                        <h2 className="text-3xl font-black mb-3 text-white tracking-tight">{product.name}</h2>
                        <div className="flex items-center gap-4">
                            <span className="text-2xl font-black text-primary drop-shadow-[0_0_15px_rgba(255,122,0,0.5)]">
                                ${calculatedPrice.toFixed(2)}
                            </span>
                            {product.discount && (
                                <span className="text-lg font-bold text-neutral-500 line-through decoration-rose-500/50">
                                    ${product.price.toFixed(2)}
                                </span>
                            )}
                        </div>

                        {product.discount && (
                            <div className="mt-4 inline-flex px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-black uppercase tracking-widest">
                                {product.discount.type === 'percentage' ? `${product.discount.value}% OFF` : `$${product.discount.value.toFixed(2)} OFF`}
                            </div>
                        )}
                    </div>
                </div>

                {/* Option Groups & Ingredients */}
                <div className="flex-1 overflow-y-auto p-8 space-y-10 no-scrollbar relative z-10">
                    {product.ingredients && product.ingredients.length > 0 && (
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xl font-black text-white">{t('pos.ingredients') || 'Included Ingredients'}</h3>
                                <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest mt-1">
                                    {t('pos.standard_recipe') || 'Standard Recipe'}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {product.ingredients.map((ing, idx) => (
                                    <div key={idx} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-neutral-300">
                                        {ing.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {(!product.optionGroups || product.optionGroups.length === 0) && (!product.ingredients || product.ingredients.length === 0) ? (
                        <div className="py-12 flex flex-col items-center justify-center text-center">
                            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-4">
                                <span className="text-4xl opacity-50">🍽️</span>
                            </div>
                            <h3 className="text-lg font-black text-white mb-2">No Customizations</h3>
                            <p className="text-neutral-500 font-medium max-w-sm">{t('pos.no_customizations') || 'This item is perfect exactly as it is.'}</p>
                        </div>
                    ) : (
                        product.optionGroups?.map((group) => (
                            <div key={group.id} className="space-y-5">
                                <div className={`flex items-end justify-between ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                    <div>
                                        <h3 className="text-xl font-black text-white">{group.name}</h3>
                                        <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest mt-1">
                                            {group.multiSelect ? 'Select Multiple' : 'Select One'}
                                        </p>
                                    </div>
                                    <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${group.required ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-white/10 text-neutral-400 border border-white/5'}`}>
                                        {group.required ? (t('pos.required') || 'Required') : (t('pos.optional') || 'Optional')}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {group.options.map((option) => {
                                        const isSelected = (selectedOptions[group.id] || []).some(o => o.id === option.id);
                                        return (
                                            <button
                                                key={option.id}
                                                onClick={() => handleOptionToggle(group, option)}
                                                className={`relative flex items-center justify-between p-5 rounded-2xl border-2 transition-all text-start w-full group overflow-hidden ${direction === 'rtl' ? 'flex-row-reverse' : ''} ${isSelected
                                                        ? 'border-primary bg-primary/10 shadow-[0_0_30px_rgba(255,122,0,0.2)]'
                                                        : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20'
                                                    }`}
                                            >
                                                {/* Purple Glow on hover */}
                                                {!isSelected && (
                                                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/0 to-purple-500/0 group-hover:from-purple-500/5 group-hover:via-purple-500/10 group-hover:to-transparent transition-all duration-500 pointer-events-none" />
                                                )}

                                                <div className={`flex items-center gap-4 relative z-10 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                    <div className={`w-7 h-7 flex items-center justify-center border-2 transition-all ${group.multiSelect ? 'rounded-lg' : 'rounded-full'} ${isSelected
                                                            ? 'border-primary bg-primary text-white scale-110'
                                                            : 'border-neutral-600 bg-black/50 group-hover:border-neutral-400'
                                                        }`}>
                                                        {isSelected && <Check className="w-4 h-4 stroke-[4]" />}
                                                    </div>
                                                    <span className={`font-bold text-base ${isSelected ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-200'}`}>{option.name}</span>
                                                </div>
                                                
                                                {option.priceModifier !== 0 && (
                                                    <div className={`relative z-10 px-3 py-1.5 rounded-lg text-xs font-black tabular-nums ${isSelected ? 'bg-primary/20 text-primary' : 'bg-white/10 text-neutral-400 group-hover:bg-white/20'}`}>
                                                        {option.priceModifier > 0 ? '+' : ''}{option.priceModifier.toFixed(2)}
                                                    </div>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        ))
                    )}
                    
                    <div className="space-y-3 pt-4 border-t border-white/5">
                        <label className="text-sm font-black text-white uppercase tracking-widest">{t('pos.special_instructions') || 'Special Instructions'}</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder={t('pos.notes_placeholder') || 'e.g. No onions, extra crispy, allergy info...'}
                            className={`w-full h-24 bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm font-medium focus:border-primary/50 outline-none resize-none transition-colors ${direction === 'rtl' ? 'text-right' : 'text-left'}`}
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-white/5 relative bg-[#050505] z-10">
                    <button
                        disabled={!isFormValid}
                        onClick={handleAddToCart}
                        className={`w-full h-16 rounded-2xl flex items-center justify-between px-8 transition-all ${isFormValid 
                            ? 'bg-gradient-to-r from-primary to-[#ff9500] hover:to-[#ffaa33] text-white shadow-[0_15px_40px_rgba(255,122,0,0.4)] hover:-translate-y-1' 
                            : 'bg-white/5 text-neutral-500 cursor-not-allowed border border-white/5'}`}
                    >
                        <span className="text-xl font-black tracking-wide uppercase">
                            {isFormValid ? (t('pos.add_to_order') || 'Add to Order') : 'Select Required'}
                        </span>
                        <div className={`flex items-center gap-3 ${!isFormValid && 'opacity-50'}`}>
                            <span className="text-sm font-bold opacity-80 uppercase tracking-widest">Total</span>
                            <span className="text-2xl font-black tabular-nums">${calculatedPrice.toFixed(2)}</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
