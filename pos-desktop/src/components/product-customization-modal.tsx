import { useState, useMemo, useEffect } from 'react';
import { type Product, type OptionGroup, type Option } from '../lib/api';
import { Button } from './button';
import { Badge } from './badge';
import { X, Check } from 'lucide-react';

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className={`relative w-full max-w-2xl bg-[var(--background)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>

                {/* Header */}
                <div className="p-6 border-b border-[var(--border)] relative bg-[var(--card)]">
                    <Button variant="ghost" size="sm" onClick={onClose} className={`absolute top-6 ${direction === 'rtl' ? 'left-6' : 'right-6'} rounded-full w-10 h-10 p-0 bg-[var(--muted)] hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]`}>
                        <X className="w-5 h-5" />
                    </Button>

                    <div className="pr-12">
                        <h2 className="text-2xl font-black mb-2">{product.name}</h2>
                        <div className="flex items-center gap-3">
                            <span className={`text-xl font-bold ${product.discount ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}`}>
                                ${calculatedPrice.toFixed(2)}
                            </span>
                            {product.discount && (
                                <span className="text-sm font-bold text-[var(--muted-foreground)] line-through">
                                    ${product.price.toFixed(2)}
                                </span>
                            )}
                        </div>

                        {product.discount && (
                            <Badge variant="success" className="mt-2 bg-[var(--success)]/10 text-[var(--success)] border-none">
                                {product.discount.type === 'percentage' ? `${product.discount.value}% OFF` : `$${product.discount.value.toFixed(2)} OFF`}
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Option Groups */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[var(--background)]">
                    {!product.optionGroups || product.optionGroups.length === 0 ? (
                        <div className="py-8 text-center text-[var(--muted-foreground)]">
                            {t('pos.no_customizations') || 'No customizations available for this item.'}
                        </div>
                    ) : (
                        product.optionGroups.map((group) => (
                            <div key={group.id} className="space-y-4">
                                <div className={`flex items-center justify-between ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                    <h3 className="text-lg font-bold">{group.name}</h3>
                                    <Badge variant={group.required ? 'warning' : 'default'} className="uppercase text-[10px] font-bold tracking-wider">
                                        {group.required ? (t('pos.required') || 'Required') : (t('pos.optional') || 'Optional')}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {group.options.map((option) => {
                                        const isSelected = (selectedOptions[group.id] || []).some(o => o.id === option.id);
                                        return (
                                            <button
                                                key={option.id}
                                                onClick={() => handleOptionToggle(group, option)}
                                                className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all text-start w-full ${direction === 'rtl' ? 'flex-row-reverse' : ''} ${isSelected
                                                        ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                                                        : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]/30'
                                                    }`}
                                            >
                                                <div className={`flex items-center gap-3 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                    <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all ${group.multiSelect ? 'rounded-md' : 'rounded-full'} ${isSelected
                                                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                                                            : 'border-[var(--muted-foreground)]/30 bg-transparent'
                                                        }`}>
                                                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                                    </div>
                                                    <span className={`font-semibold ${isSelected ? 'text-[var(--foreground)]' : 'text-[var(--muted-foreground)]'}`}>{option.name}</span>
                                                </div>
                                                {option.priceModifier > 0 && (
                                                    <span className={`font-bold text-sm ${isSelected ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'}`}>
                                                        +${option.priceModifier.toFixed(2)}
                                                    </span>
                                                )}
                                                {option.priceModifier < 0 && (
                                                    <span className={`font-bold text-sm ${isSelected ? 'text-[var(--success)]' : 'text-[var(--muted-foreground)]'}`}>
                                                        -${Math.abs(option.priceModifier).toFixed(2)}
                                                    </span>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-[var(--border)] bg-[var(--card)]">
                    <Button
                        variant="primary"
                        size="lg"
                        className="w-full h-14 text-lg font-black rounded-xl shadow-lg shadow-[var(--primary)]/20"
                        disabled={!isFormValid}
                        onClick={handleAddToCart}
                    >
                        {t('pos.add_base')} • ${calculatedPrice.toFixed(2)}
                    </Button>
                </div>
            </div>
        </div>
    );
}
