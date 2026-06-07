import { useState, useMemo, useEffect } from 'react';
import { type Product, type OptionGroup, type Option } from '../lib/api';
import { Button } from './button';
import { X, Check, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProductCustomizationModalProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    onAddToCart: (product: Product, selectedOptions: Record<string, Option[]>, calculatedPrice: number) => void;
    direction: 'ltr' | 'rtl';
    t: (key: string) => string;
}

export function ProductCustomizationModal({ product, isOpen, onClose, onAddToCart, direction, t }: ProductCustomizationModalProps) {
    // Store selected options categorized by group ID
    const [selectedOptions, setSelectedOptions] = useState<Record<string, Option[]>>({});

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
            onAddToCart(product, selectedOptions, calculatedPrice);
            onClose();
        }
    };

    if (!isOpen || !product) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                    onClick={onClose}
                />

                <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className={`relative w-full max-w-2xl bg-black/90 sm:bg-black/80 backdrop-blur-3xl sm:border border-white/10 rounded-t-[2.5rem] sm:rounded-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[95vh] sm:max-h-[90vh] ${direction === 'rtl' ? 'text-right font-cairo' : 'text-left font-inter'}`}
                >
                    {/* Mobile Bottom Sheet Handle */}
                    <div className="w-full flex justify-center py-4 sm:hidden">
                        <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                    </div>

                    {/* Header */}
                    <div className="p-6 sm:p-8 lg:p-10 border-b border-white/5 relative bg-white/[0.02]">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className={`hidden sm:flex absolute top-8 ${direction === 'rtl' ? 'left-8' : 'right-8'} rounded-2xl w-12 h-12 bg-white/5 border border-white/10 hover:bg-red-500/10 hover:text-red-500 transition-all`}
                        >
                            <X className="w-6 h-6" />
                        </Button>

                        <div className={`sm:${direction === 'rtl' ? 'pl-14' : 'pr-14'}`}>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="px-3 py-1 bg-gradient-to-r from-primary to-accent text-white rounded-lg font-black text-[8px] uppercase tracking-widest italic select-none shadow-[0_0_15px_rgba(255,122,0,0.4)]">
                                    {product.category}
                                </div>
                                <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-neutral-400 text-[8px] font-black uppercase tracking-widest italic">
                                    SYNTHETIC_ASSET
                                </div>
                            </div>
                            <h2 className="text-3xl lg:text-4xl font-black text-white italic tracking-tighter uppercase font-geist-mono leading-none mb-4">{product.name}</h2>

                            <div className={`flex items-center gap-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                <span className={`text-2xl font-black italic font-geist-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-primary to-accent tabular-nums drop-shadow-md`}>
                                    ${Number(calculatedPrice).toFixed(2)}
                                </span>
                                {product.discount && (
                                    <span className="text-sm font-bold text-neutral-600 line-through italic font-geist-mono">
                                        ${(Number(product.price) || 0).toFixed(2)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Option Groups */}
                    <div className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10 space-y-8 sm:space-y-10 no-scrollbar">
                        {!product.optionGroups || product.optionGroups.length === 0 ? (
                            <div className="py-20 text-center">
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5 opacity-20 shadow-inner">
                                    <X className="w-10 h-10 text-neutral-500" />
                                </div>
                                <h3 className="text-xl font-black text-neutral-500 uppercase italic font-geist-mono">{t('pos.no_customizations') || 'NO_MODIFIERS_DETECTED'}</h3>
                                <p className="text-[10px] font-black text-neutral-600 uppercase tracking-widest mt-2">{t('pos.standard_issue') || 'Unit configuration is locked to baseline.'}</p>
                            </div>
                        ) : (
                            product.optionGroups.map((group) => (
                                <div key={group.id} className="space-y-6">
                                    <div className={`flex items-center justify-between gap-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-1.5 h-6 bg-gradient-to-b from-primary to-accent rounded-full group-hover:h-8 transition-all" />
                                            <h3 className="text-lg sm:text-xl font-black text-white italic tracking-tight uppercase font-geist-mono drop-shadow-md">{group.name}</h3>
                                        </div>
                                        <div className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase italic border ${group.required ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : 'bg-white/5 text-neutral-400 border-white/10'}`}>
                                            {group.required ? (t('pos.required') || 'MANDATORY') : (t('pos.optional') || 'VOLUNTARY')}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {group.options.map((option) => {
                                            const isSelected = (selectedOptions[group.id] || []).some(o => o.id === option.id);
                                            return (
                                                <button
                                                    key={option.id}
                                                    onClick={() => handleOptionToggle(group, option)}
                                                    className={`group relative flex items-center justify-between p-5 sm:p-6 rounded-2xl sm:rounded-[2rem] border-2 transition-all duration-300 text-start overflow-hidden ${direction === 'rtl' ? 'flex-row-reverse' : ''} ${isSelected
                                                        ? 'border-primary/50 bg-primary/10 shadow-[0_10px_30px_rgba(255,122,0,0.2)]'
                                                        : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-primary/20'
                                                        }`}
                                                >
                                                    <div className={`flex items-center gap-4 relative z-10 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all duration-500 ${group.multiSelect ? 'rounded-md' : 'rounded-full'} ${isSelected
                                                            ? 'border-primary bg-primary text-black shadow-[0_0_15px_rgba(255,122,0,0.5)]'
                                                            : 'border-neutral-700 bg-transparent'
                                                            }`}>
                                                            {isSelected && <Check className="w-4 h-4 stroke-[4]" />}
                                                        </div>
                                                        <div>
                                                            <span className={`text-sm sm:text-base font-black uppercase italic tracking-tight transition-colors ${isSelected ? 'text-white' : 'text-neutral-400 group-hover:text-white'}`}>{option.name}</span>
                                                        </div>
                                                    </div>

                                                    {option.priceModifier !== 0 && (
                                                        <div className={`text-xs font-black font-geist-mono italic tracking-tighter tabular-nums relative z-10 ${isSelected ? 'text-primary drop-shadow-md' : 'text-neutral-500 group-hover:text-neutral-400'}`}>
                                                            {option.priceModifier > 0 ? `+$${Number(option.priceModifier).toFixed(2)}` : `-$${Math.abs(Number(option.priceModifier)).toFixed(2)}`}
                                                        </div>
                                                    )}

                                                    <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-100%] group-hover:translate-x-[100%] duration-1000 ease-in-out`} />
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-6 sm:p-8 lg:p-10 border-t border-white/10 bg-white/[0.02] backdrop-blur-3xl pb-8 sm:pb-10">
                        <Button
                            variant="primary"
                            className="w-full h-16 sm:h-20 text-base sm:text-lg font-black italic uppercase tracking-widest rounded-2xl sm:rounded-[2rem] shadow-[0_15px_40px_rgba(255,122,0,0.4)] gap-4 bg-gradient-to-r from-primary to-accent border-none text-white hover:scale-[1.02] transition-all relative overflow-hidden group"
                            disabled={!isFormValid}
                            onClick={handleAddToCart}
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <Plus className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" />
                            <span className="relative z-10 drop-shadow-md flex items-center gap-2">
                                {t('pos.add_base') || 'COMMIT_TO_PAYLOAD'} • 
                                <AnimatePresence mode="popLayout">
                                    <motion.span
                                        key={calculatedPrice}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        className="inline-block tabular-nums"
                                    >
                                        ${Number(calculatedPrice).toFixed(2)}
                                    </motion.span>
                                </AnimatePresence>
                            </span>
                        </Button>
                        <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6 opacity-60">
                            <div className={`w-1 h-1 rounded-full ${isFormValid ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]'}`} />
                            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-400 italic">
                                {isFormValid ? 'VALIDATION_SUCCESS' : 'AWAITING_MANDATORY_INPUT'}
                            </span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );

}
