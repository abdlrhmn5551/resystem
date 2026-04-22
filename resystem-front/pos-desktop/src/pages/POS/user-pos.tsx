import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import { Badge } from '../../components/badge';
import {
    Search,
    ShoppingCart,
    Plus,
    Minus,
    X,
    ChevronRight,
    ChevronLeft,
    Star,
    Clock,
    ArrowLeft,
    ArrowRight
} from 'lucide-react';
import { api, type Product, type Category, type Option } from '../../lib/api';
import { toast } from 'sonner';
import { Link } from 'react-router';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCustomizationModal } from '../../components/product-customization-modal';

interface CartItem extends Product {
    cartItemId: string;
    quantity: number;
    selectedOptions: Record<string, Option[]>;
    calculatedPrice: number;
}

export function UserPOS() {
    const { t, direction } = useLanguage();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [p, c] = await Promise.all([api.products.getAll(), api.categories.getAll()]);
            setProducts(p);
            setCategories(c);
        } catch (e) {
            toast.error('Failed to load menu');
        } finally {
            setLoading(false);
        }
    };

    const generateCartItemId = (productId: string, options: Record<string, Option[]>) => {
        const optionIds = Object.values(options).flat().map(o => o.id).sort().join('-');
        return `${productId}-${optionIds}`;
    };

    const handleAddToCart = (product: Product, selectedOptions: Record<string, Option[]>, calculatedPrice: number) => {
        const cartItemId = generateCartItemId(product.id, selectedOptions);
        const existing = cart.find(item => item.cartItemId === cartItemId);

        if (existing) {
            setCart(cart.map(item =>
                item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setCart([...cart, {
                ...product,
                cartItemId,
                quantity: 1,
                selectedOptions,
                calculatedPrice
            }]);
        }
        toast.success(`${product.name} ${t('pos.add_to_cart')}`, { duration: 1000 });
        setCustomizingProduct(null);
    };

    const updateQuantity = (cartItemId: string, delta: number) => {
        setCart(cart.map(item =>
            item.cartItemId === cartItemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        ).filter(item => item.quantity > 0));
    };

    const removeFromCart = (cartItemId: string) => {
        setCart(cart.filter(item => item.cartItemId !== cartItemId));
    }

    const filteredProducts = products.filter(p => {
        const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const subtotal = cart.reduce((sum, item) => sum + (item.calculatedPrice * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div className="min-h-screen bg-[var(--background)] flex flex-col transition-all duration-300">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-[var(--background)]/80 backdrop-blur-md border-b border-[var(--border)] px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/">
                            <Button variant="ghost" size="sm" className="rounded-full">
                                {direction === 'rtl' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
                            </Button>
                        </Link>
                        <div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">
                                {t('pos.title')}
                            </h1>
                            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                                <Clock className="w-3 h-3" /> {t('pos.wait_time')}
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <Button
                            variant="primary"
                            className="rounded-full shadow-lg shadow-[var(--primary)]/20 px-6"
                            onClick={() => setIsCartOpen(true)}
                        >
                            <ShoppingCart className={`w-5 h-5 ${direction === 'rtl' ? 'ml-2' : 'mr-2'}`} />
                            <span className="font-bold">{totalItems}</span>
                        </Button>
                        {totalItems > 0 && (
                            <div className={`absolute -top-1 ${direction === 'rtl' ? '-left-1' : '-right-1'} w-4 h-4 bg-[var(--danger)] rounded-full animate-ping`} />
                        )}
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 pb-32">
                {/* Search & Categories */}
                <div className="space-y-6 mb-10">
                    <div className="relative group">
                        <Search className={`absolute ${direction === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)] group-focus-within:text-[var(--primary)] transition-colors`} />
                        <input
                            type="text"
                            placeholder={t('pos.search_placeholder')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={`w-full ${direction === 'rtl' ? 'pr-12 pl-6' : 'pl-12 pr-6'} py-4 bg-[var(--muted)] border-2 border-transparent rounded-2xl focus:outline-none focus:border-[var(--primary)] focus:bg-[var(--background)] transition-all shadow-sm`}
                        />
                    </div>

                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {['All', ...categories.map(c => c.name)].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-6 py-2.5 rounded-full font-semibold whitespace-nowrap transition-all border-2 ${activeCategory === cat
                                    ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20'
                                    : 'bg-[var(--card)] border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]'
                                    }`}
                            >
                                {cat === 'All' ? t('pos.all_categories') : cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        [1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-48 bg-[var(--muted)] animate-pulse rounded-3xl" />)
                    ) : filteredProducts.length > 0 ? (
                        filteredProducts.map((p) => (
                            <Card key={p.id} className="group border-none shadow-sm hover:shadow-xl transition-all rounded-3xl overflow-hidden bg-[var(--card)]">
                                <CardContent className="p-0 text-start">
                                    <div className="relative aspect-[4/3] bg-[var(--muted)] flex items-center justify-center overflow-hidden">
                                        <span className="text-6xl group-hover:scale-110 transition-transform duration-500">🍽️</span>
                                        <div className={`absolute top-4 ${direction === 'rtl' ? 'left-4' : 'right-4'} flex flex-col gap-2`}>
                                            <Badge variant="success" className="bg-white/90 backdrop-blur-sm text-[var(--success)] border-none font-bold">
                                                <Star className={`w-3 h-3 fill-current ${direction === 'rtl' ? 'ml-1' : 'mr-1'}`} /> 4.8
                                            </Badge>
                                            {p.discount && (
                                                <Badge variant="warning" className="bg-white/90 backdrop-blur-sm text-[var(--warning)] border-none font-bold shadow-md">
                                                    {p.discount.type === 'percentage' ? `-${p.discount.value}%` : `-$${p.discount.value}`}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <div className={`flex justify-between items-start mb-2 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                            <h3 className="font-bold text-lg text-[var(--foreground)]">{p.name}</h3>
                                            <span className="font-black text-xl text-[var(--primary)]">
                                                ${p.price.toFixed(2)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-[var(--muted-foreground)] line-clamp-2 mb-6">
                                            {p.optionGroups && p.optionGroups.length > 0 ? t('pos.customizable') || 'Customizable item' : t('pos.product_desc')}
                                        </p>
                                        <Button
                                            variant="secondary"
                                            className="w-full rounded-2xl group-hover:bg-[var(--primary)] group-hover:text-white transition-all font-bold h-12"
                                            onClick={() => setCustomizingProduct(p)}
                                        >
                                            {p.optionGroups && p.optionGroups.length > 0
                                                ? (t('pos.customize') || 'Customize')
                                                : <><Plus className={`w-5 h-5 ${direction === 'rtl' ? 'ml-1' : 'mr-1'}`} /> {t('pos.add_to_order')}</>}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center">
                            <div className="w-20 h-20 bg-[var(--muted)] rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">🔍</div>
                            <h3 className="text-xl font-bold">{t('pos.no_results')}</h3>
                            <p className="text-[var(--muted-foreground)]">{t('pos.no_results_desc')}</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Cart Drawer Overlay */}
            {isCartOpen && (
                <div className="fixed inset-0 z-50 overflow-hidden">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
                    <div className={`absolute ${direction === 'rtl' ? 'left-0 animate-in slide-in-from-left' : 'right-0 animate-in slide-in-from-right'} top-0 bottom-0 w-full max-w-md bg-[var(--background)] shadow-2xl flex flex-col duration-300`}>
                        <div className="p-6 border-b border-[var(--border)] flex items-center justify-between">
                            <h2 className="text-2xl font-black">{t('pos.cart_title')}</h2>
                            <Button variant="ghost" size="sm" onClick={() => setIsCartOpen(false)} className="rounded-full">
                                <X className="w-6 h-6" />
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                                    <div className="w-24 h-24 bg-[var(--muted)] rounded-full flex items-center justify-center mb-6 text-5xl">🛒</div>
                                    <h3 className="text-xl font-bold mb-2">{t('pos.cart_empty')}</h3>
                                    <p className="text-sm max-w-[200px]">{t('pos.cart_empty_desc')}</p>
                                </div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.cartItemId} className={`flex gap-4 group ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                        <div className="w-20 h-20 bg-[var(--muted)] rounded-2xl flex items-center justify-center text-3xl">🍽️</div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <div>
                                                    <h4 className="font-bold leading-tight">{item.name}</h4>
                                                    <p className={`text-xs text-[var(--muted-foreground)] ${direction === 'rtl' ? 'text-end' : 'text-start'}`}>
                                                        {item.category}
                                                    </p>
                                                </div>
                                                <span className="font-bold whitespace-nowrap">${(item.calculatedPrice * item.quantity).toFixed(2)}</span>
                                            </div>

                                            {/* Modifiers Display */}
                                            {Object.keys(item.selectedOptions).length > 0 && (
                                                <div className={`flex flex-wrap gap-1 mb-3 ${direction === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                                                    {Object.values(item.selectedOptions).flat().map(opt => (
                                                        <span key={opt.id} className="inline-block px-1.5 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] text-[10px] font-bold rounded-md whitespace-nowrap">
                                                            + {opt.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            {item.discount && (
                                                <div className={`mb-3 ${direction === 'rtl' ? 'text-end' : 'text-start'}`}>
                                                    <Badge variant="warning" className="text-[9px] font-black tracking-wider shadow-sm uppercase">
                                                        Discount Applied
                                                    </Badge>
                                                </div>
                                            )}

                                            <div className={`flex items-center gap-4 ${direction === 'rtl' ? 'justify-end' : 'justify-start'} mt-2`}>
                                                <div className="flex items-center bg-[var(--muted)] rounded-xl p-1">
                                                    <button onClick={() => updateQuantity(item.cartItemId, -1)} className="p-1 hover:text-[var(--primary)] transition-colors">
                                                        <Minus className="w-4 h-4" />
                                                    </button>
                                                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.cartItemId, 1)} className="p-1 hover:text-[var(--primary)] transition-colors">
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <button onClick={() => removeFromCart(item.cartItemId)} className="p-2 text-[var(--danger)] hover:bg-[var(--danger)]/10 rounded-xl transition-colors opacity-0 group-hover:opacity-100">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-6 border-t border-[var(--border)] bg-[var(--muted)]/30 space-y-4">
                            <div className="flex justify-between items-center text-lg">
                                <span className="font-bold text-[var(--muted-foreground)]">{t('pos.subtotal')}</span>
                                <span className="font-black text-2xl">${subtotal.toFixed(2)}</span>
                            </div>
                            <Button
                                variant="primary"
                                size="lg"
                                className="w-full rounded-2xl h-16 text-lg font-black shadow-lg shadow-[var(--primary)]/20"
                                disabled={cart.length === 0}
                                onClick={() => {
                                    toast.success(t('pos.coming_soon'));
                                }}
                            >
                                {t('pos.checkout')}
                                {direction === 'rtl' ? <ChevronLeft className="w-5 h-5 mr-2" /> : <ChevronRight className="w-5 h-5 ml-2" />}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Customization Modal */}
            <ProductCustomizationModal
                product={customizingProduct}
                isOpen={!!customizingProduct}
                onClose={() => setCustomizingProduct(null)}
                onAddToCart={handleAddToCart}
                direction={direction}
                t={t}
            />

            {/* Floating Bottom Navigation (User POS) */}
            {!isCartOpen && totalItems > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Button
                        variant="primary"
                        size="lg"
                        className="rounded-full px-8 h-14 shadow-2xl shadow-[var(--primary)]/40 flex items-center gap-4 border-2 border-white/20 backdrop-blur-lg"
                        onClick={() => setIsCartOpen(true)}
                    >
                        <div className={`flex flex-col items-start leading-tight ${direction === 'rtl' ? 'items-end' : 'items-start'}`}>
                            <span className="text-[10px] uppercase font-black opacity-80 letter-spacing-widest">{t('pos.selected_items')}</span>
                            <span className="font-black text-lg">{totalItems} {t('pos.items')} • ${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="w-px h-8 bg-white/20" />
                        {direction === 'rtl' ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
                    </Button>
                </div>
            )}
        </div>
    );
}
