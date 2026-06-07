import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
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
    ArrowRight,
    Trash2,
    Zap
} from 'lucide-react';
import { api, type Product, type Category, type Option } from '../../lib/api';
import { toast } from 'sonner';
import { Link, useParams } from 'react-router';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCustomizationModal } from '../../components/product-customization-modal';
import { motion, AnimatePresence } from 'framer-motion';
import { echo } from '../../../services/echo';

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
    const [isProcessing, setIsProcessing] = useState(false);

    const [activeOrder, setActiveOrder] = useState<any>(null);
    const [timeRemaining, setTimeRemaining] = useState<number>(0);
    const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

    const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
    
    const prevStatusRef = useRef<string | null>(null);
    const [isConnected, setIsConnected] = useState(true);

    // Timer for editable window
    useEffect(() => {
        let interval: number;
        if (activeOrder && activeOrder.editable_until) {
            interval = window.setInterval(() => {
                const remaining = new Date(activeOrder.editable_until).getTime() - Date.now();
                if (remaining <= 0) {
                    setTimeRemaining(0);
                    // Do not clear active order here, just lock edits
                    window.clearInterval(interval);
                } else {
                    setTimeRemaining(Math.ceil(remaining / 1000));
                }
            }, 1000);
        }
        return () => window.clearInterval(interval);
    }, [activeOrder]);

    // Initial load from localStorage
    useEffect(() => {
        const savedOrderId = localStorage.getItem('resystem_active_order_id');
        if (savedOrderId) {
            api.guest.getOrder(savedOrderId).then(order => {
                if (['delivered', 'cancelled', 'rejected'].includes(order.status)) {
                    localStorage.removeItem('resystem_active_order_id');
                } else {
                    setActiveOrder({
                        ...order,
                        cartItems: order.items?.map((i: any) => ({
                            id: i.product.id,
                            name: i.product.name,
                            category: i.product.category || 'Uncategorized',
                            quantity: i.quantity,
                            calculatedPrice: i.price,
                            selectedOptions: i.product_options ? { modifiers: i.product_options } : {}
                        })) || []
                    });
                }
            }).catch(() => {
                localStorage.removeItem('resystem_active_order_id');
            });
        }
    }, []);

    // WebSocket listener centralized
    useEffect(() => {
        if (!activeOrder?.id) return;

        if (!prevStatusRef.current) prevStatusRef.current = activeOrder.status;

        const channel = echo.channel(`order.${activeOrder.id}`);

        const handleStatus = (status: string, message?: string) => {
            if (prevStatusRef.current === status) return; // Prevent duplicate toasts
            prevStatusRef.current = status;
            
            if (message) {
                if (status === 'rejected' || status === 'cancelled') toast.error(message);
                else toast.success(message);
            }
            
            setActiveOrder((prev: any) => prev ? { ...prev, status } : null);

            if (['delivered', 'cancelled', 'rejected'].includes(status)) {
                localStorage.removeItem('resystem_active_order_id');
            }
        };

        channel.listen('OrderAccepted', () => handleStatus('accepted', t('pos.order_accepted') || 'Order has been ACCEPTED by the host.'));
        channel.listen('OrderRejected', () => handleStatus('rejected', t('pos.order_rejected') || 'Order has been REJECTED by the host.'));
        
        channel.listen('OrderStatusUpdated', (e: any) => {
            let msg = '';
            if (e.order.status === 'preparing') msg = 'Your order is now being prepared!';
            if (e.order.status === 'ready') msg = 'Your order is ready!';
            if (e.order.status === 'delivered') msg = 'Your order has been delivered. Enjoy!';
            if (e.order.status === 'cancelled') msg = 'Your order was cancelled by the host.';
            handleStatus(e.order.status, msg);
        });

        const pusher = (echo.connector as any).pusher;
        if (pusher && pusher.connection) {
            pusher.connection.bind('connected', () => setIsConnected(true));
            pusher.connection.bind('unavailable', () => setIsConnected(false));
            pusher.connection.bind('failed', () => setIsConnected(false));
            pusher.connection.bind('disconnected', () => setIsConnected(false));
        }

        return () => {
            channel.stopListening('OrderAccepted');
            channel.stopListening('OrderRejected');
            channel.stopListening('OrderStatusUpdated');
            echo.leaveChannel(`order.${activeOrder.id}`);
            if (pusher && pusher.connection) {
                pusher.connection.unbind('connected');
                pusher.connection.unbind('unavailable');
                pusher.connection.unbind('failed');
                pusher.connection.unbind('disconnected');
            }
        };
    }, [activeOrder?.id, t]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [p, c] = await Promise.all([api.guest.getProducts(), api.guest.getCategories()]);
            setProducts(p);
            setCategories(c);
        } catch (e) {
            toast.error('Failed to synchronize menu nodes');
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
        toast.success(`${product.name} initialized in cart`, { duration: 1000 });
        setCustomizingProduct(null);
    };

    const updateQuantity = (cartItemId: string, delta: number) => {
        setCart(cart.map(item =>
            item.cartItemId === cartItemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        ).filter(item => item.quantity > 0));
    };

    const removeFromCart = (cartItemId: string) => {
        setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
    };

    const { tableId } = useParams();

    const executeOrder = async () => {
        if (cart.length === 0) return;
        setIsProcessing(true);
        try {
            const restaurantId = products[0]?.restaurant_id;
            const orderData = {
                type: 'dine_in',
                source_type: 'table_qr',
                restaurant_id: restaurantId,
                table_number: tableId,
                total_amount: subtotal * 1.15,
                tax_amount: subtotal * 0.15,
                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    price: item.calculatedPrice,
                    options: Object.values(item.selectedOptions).flat().map(opt => ({
                        id: opt.id,
                        name: opt.name,
                        priceModifier: opt.priceModifier
                    }))
                }))
            };

            let order;
            if (editingOrderId) {
                order = await api.guest.updateOrder(editingOrderId, orderData);
                toast.success('Order successfully updated.');
                setEditingOrderId(null);
            } else {
                order = await api.guest.saveOrder(orderData);
                toast.success(t('pos.order_success') || 'Order Transmission Successful. Host Synchronized.');
            }
            
            // Set active order for editing window
            setActiveOrder({
                ...order,
                cartItems: [...cart]
            });
            localStorage.setItem('resystem_active_order_id', order.id);
            
            setCart([]);
            setIsCartOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Transmission Failure');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCancelOrder = async () => {
        if (!activeOrder) return;
        try {
            await api.guest.deleteOrder(activeOrder.id);
            toast.success('Order cancelled successfully.');
            setActiveOrder(null);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to cancel order');
        }
    };

    const handleEditOrder = () => {
        if (!activeOrder) return;
        setEditingOrderId(activeOrder.id);
        setCart(activeOrder.cartItems || []);
        setActiveOrder(null);
        setIsCartOpen(true);
        toast.success('You can now modify your cart. Submit to save changes.');
    };

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, activeCategory, searchQuery]);

    const subtotal = cart.reduce((sum, item) => sum + (item.calculatedPrice * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div className={`min-h-screen bg-[#0B0B0B] text-white flex flex-col transition-all duration-300 selection:bg-primary/30 ${direction === 'rtl' ? 'font-cairo' : 'font-inter'}`}>
            {/* Animated Background */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '3s' }} />
            </div>

            {/* Header */}
            <header className="sticky top-0 z-40 bg-black/40 backdrop-blur-2xl border-b border-white/5 px-4 md:px-6 h-20 md:h-24 flex items-center">
                <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
                    <div className="flex items-center gap-4 md:gap-6">
                        <Link to="/">
                            <Button variant="ghost" className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 hover:bg-red-500/10 hover:text-red-500 transition-all p-0">
                                {direction === 'rtl' ? <ArrowRight className="w-4 h-4 md:w-5 md:h-5" /> : <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />}
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-lg md:text-2xl font-black italic tracking-tighter uppercase font-geist-mono leading-none">
                                RE<span className="text-primary">SYSTEM</span> <br />
                                <span className="text-[8px] md:text-[10px] font-black text-neutral-600 tracking-[0.3em] md:tracking-[0.4em] not-italic ml-0.5">Digital Menu</span>
                            </h1>
                        </div>
                    </div>

                    <div className="relative">
                        <Button
                            variant="primary"
                            className="h-12 md:h-14 rounded-xl md:rounded-2xl shadow-2xl shadow-primary/20 px-4 md:px-8 font-black uppercase tracking-widest text-[10px] md:text-xs gap-2 md:gap-3"
                            onClick={() => setIsCartOpen(true)}
                        >
                            <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="font-geist-mono italic text-base md:text-lg">{totalItems}</span>
                        </Button>
                        <AnimatePresence>
                            {totalItems > 0 && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className={`absolute -top-1 ${direction === 'rtl' ? '-left-1' : '-right-1'} w-3 h-3 md:w-4 md:h-4 bg-primary rounded-full shadow-[0_0_10px_#FF7A00] pulse`}
                                />
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-6 md:py-10 pb-40">
                {/* Search & Categories */}
                <div className="space-y-6 md:space-y-8 mb-8 md:mb-12">
                    <div className="relative group">
                        <Search className={`absolute ${direction === 'rtl' ? 'right-5 md:right-6' : 'left-5 md:left-6'} top-1/2 -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-neutral-600 group-focus-within:text-primary transition-colors`} />
                        <input
                            type="text"
                            placeholder={t('pos.search_placeholder') || 'Probe the menu...'}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={`w-full h-16 md:h-20 bg-white/5 border border-white/5 rounded-2xl md:rounded-[2rem] text-base md:text-lg font-bold placeholder:text-neutral-700 outline-none transition-all focus:border-primary/50 focus:bg-white/[0.08] ${direction === 'rtl' ? 'pr-14 md:pr-16 pl-6 md:pl-8' : 'pl-14 md:pl-16 pr-6 md:pr-8'}`}
                        />
                    </div>

                    <div className="sticky top-20 md:top-24 z-30 bg-[#0B0B0B]/80 backdrop-blur-xl py-4 flex gap-2 md:gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                        {['All', ...categories.map(c => c.name)].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`h-12 md:h-14 px-6 md:px-8 rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] whitespace-nowrap transition-all border shrink-0 ${activeCategory === cat
                                    ? 'bg-primary text-black border-primary shadow-xl shadow-primary/20 italic'
                                    : 'bg-white/5 border-white/5 text-neutral-500 hover:border-white/10 hover:text-white'
                                    }`}
                            >
                                {cat === 'All' ? t('pos.all_categories') || 'GALAXY' : cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info Strip */}
                <div className="mb-8 md:mb-12 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="h-28 md:h-32 bg-white/5 border border-white/5 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 flex items-center gap-4 md:gap-6 group hover:border-primary/20 transition-all">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-xl md:rounded-[1.5rem] flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                            <Clock className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        <div>
                            <div className="text-[8px] md:text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1">Estimated latency</div>
                            <div className="text-lg md:text-xl font-black text-white uppercase italic tracking-tighter font-geist-mono leading-none">{t('pos.wait_time') || '15-20 MINUTES'}</div>
                        </div>
                    </div>
                    <div className="h-28 md:h-32 bg-white/5 border border-white/5 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 flex items-center gap-4 md:gap-6 group hover:border-primary/20 transition-all">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-purple-500/10 rounded-xl md:rounded-[1.5rem] flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform shrink-0">
                            <Zap className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        <div>
                            <div className="text-[8px] md:text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1">Dynamic Pricing</div>
                            <div className="text-lg md:text-xl font-black text-white uppercase italic tracking-tighter font-geist-mono leading-none">L1 OPTIMIZED</div>
                        </div>
                    </div>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {loading ? (
                        [1, 2, 3, 4, 5, 6].map(i => <div key={i} className="aspect-[4/5] bg-white/5 border border-white/5 animate-pulse rounded-[2.5rem] md:rounded-[3rem]" />)
                    ) : filteredProducts.length > 0 ? (
                        filteredProducts.map((p, idx) => (
                            <motion.div
                                key={p.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="group"
                            >
                                <Card
                                    className="border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-primary/20 transition-all duration-500 rounded-[2.5rem] md:rounded-[3rem] overflow-hidden active:scale-[0.98] cursor-pointer"
                                    onClick={() => setCustomizingProduct(p)}
                                >
                                    <CardContent className="p-0 text-start flex flex-col">
                                        <div className="relative aspect-[4/3] bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center overflow-hidden">
                                            {p.image ? (
                                                <img src={p.image} alt={p.name} className="absolute inset-0 w-full h-full object-cover transform transition-transform group-hover:scale-110 duration-700" />
                                            ) : (
                                                <>
                                                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                                                    <div className="text-6xl md:text-7xl group-hover:scale-125 transition-transform duration-700 select-none drop-shadow-2xl">🍽️</div>
                                                </>
                                            )}
                                            <div className={`absolute top-4 md:top-6 ${direction === 'rtl' ? 'left-4 md:left-6' : 'right-4 md:right-6'} flex flex-col gap-2 md:gap-3`}>
                                                <div className="px-3 md:px-4 py-1.5 md:py-2 bg-black/60 backdrop-blur-xl rounded-xl md:rounded-2xl flex items-center gap-2 border border-white/10">
                                                    <Star className="w-3 md:w-3.5 h-3 md:h-3.5 text-primary fill-primary" />
                                                    <span className="text-[10px] md:text-xs font-black text-white font-geist-mono">4.8</span>
                                                </div>
                                                {p.discount && (
                                                    <div className="px-3 md:px-4 py-1.5 md:py-2 bg-primary text-black rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest italic shadow-xl shadow-primary/20">
                                                        {p.discount.type === 'percentage' ? `-${p.discount.value}%` : `-$${p.discount.value}`}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="p-6 md:p-8">
                                            <div className="flex justify-between items-start mb-4 gap-4">
                                                <div>
                                                    <h3 className="font-black text-lg md:text-xl text-white uppercase italic tracking-tighter font-geist-mono group-hover:text-primary transition-colors leading-tight">{p.name}</h3>
                                                    <p className="text-[9px] md:text-[10px] font-black text-neutral-600 uppercase tracking-widest mt-1">{p.category}</p>
                                                </div>
                                                <div className="text-xl md:text-2xl font-black text-white italic font-geist-mono tracking-tighter tabular-nums shrink-0">
                                                    ${(Number(p.price) || 0).toFixed(2)}
                                                </div>
                                            </div>
                                            <p className="text-[10px] md:text-xs font-bold text-neutral-600 line-clamp-2 mb-6 md:mb-8 leading-relaxed">
                                                {p.optionGroups && p.optionGroups.length > 0 ? t('pos.customizable') || 'Quantum modifiers available for enhanced profile.' : t('pos.product_desc') || 'High-fidelity culinary asset synthesized for ultimate consumption.'}
                                            </p>
                                            <Button
                                                variant="secondary"
                                                className="w-full h-14 md:h-16 rounded-xl md:rounded-2xl bg-white/5 border border-white/5 group-hover:bg-primary group-hover:text-black group-hover:border-primary transition-all font-black uppercase tracking-widest text-[9px] md:text-[10px] gap-2 md:gap-3 italic"
                                            >
                                                {p.optionGroups && p.optionGroups.length > 0
                                                    ? (t('pos.customize') || 'SYNC MODIFIERS')
                                                    : <><Plus className="w-4 h-4 md:w-5 md:h-5" /> {t('pos.add_to_order') || 'ADD TO PAYLOAD'}</>}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 md:py-32 text-center">
                            <div className="w-24 h-24 md:w-32 md:h-32 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 md:mb-8 border border-white/5">
                                <Search className="w-10 h-10 md:w-12 md:h-12 text-neutral-800" />
                            </div>
                            <h3 className="text-xl md:text-2xl font-black text-white uppercase italic font-geist-mono">{t('pos.no_results') || 'NODE NOT FOUND'}</h3>
                            <p className="text-[9px] md:text-[10px] font-black text-neutral-600 uppercase tracking-widest mt-3">{t('pos.no_results_desc') || 'The requested asset does not exist in the current grid.'}</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Cart Drawer */}
            <AnimatePresence>
                {isCartOpen && (
                    <div className="fixed inset-0 z-50 overflow-hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                            onClick={() => setIsCartOpen(false)}
                        />
                        <motion.div
                            initial={{ x: direction === 'rtl' ? -500 : 500 }}
                            animate={{ x: 0 }}
                            exit={{ x: direction === 'rtl' ? -500 : 500 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className={`absolute ${direction === 'rtl' ? 'left-0' : 'right-0'} top-0 bottom-0 w-full md:max-w-lg bg-black shadow-[0_0_100px_rgba(0,0,0,0.5)] md:border-l border-white/5 flex flex-col`}
                        >
                            <div className="p-6 md:p-10 border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-4 md:gap-5">
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-xl md:rounded-2xl flex items-center justify-center text-primary">
                                        <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl md:text-2xl font-black italic tracking-tighter uppercase font-geist-mono leading-none">{t('pos.cart_title') || 'TERMINAL REGISTRY'}</h2>
                                        <p className="text-[8px] md:text-[10px] font-black text-neutral-600 uppercase tracking-widest mt-1">Awaiting Synchronization</p>
                                    </div>
                                </div>
                                <Button variant="ghost" onClick={() => setIsCartOpen(false)} className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl hover:bg-white/5 text-neutral-600 p-0">
                                    <X className="w-5 h-5 md:w-6 md:h-6" />
                                </Button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 md:space-y-10 no-scrollbar">
                                {cart.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-20">
                                        <ShoppingCart className="w-20 h-20 md:w-24 md:h-24 mb-6 md:mb-8" />
                                        <h3 className="text-lg md:text-xl font-black uppercase italic font-geist-mono">{t('pos.cart_empty') || 'REGISTRY EMPTY'}</h3>
                                        <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest mt-2">{t('pos.cart_empty_desc') || 'No culinary assets queued for processing.'}</p>
                                    </div>
                                ) : (
                                    <AnimatePresence mode="popLayout">
                                        {cart.map((item) => (
                                            <motion.div
                                                layout
                                                key={item.cartItemId}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className={`flex gap-4 md:gap-6 group ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}
                                            >
                                                <div className="w-20 h-20 md:w-24 md:h-24 bg-white/5 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 flex items-center justify-center text-3xl md:text-4xl shadow-2xl relative overflow-hidden group-hover:border-primary/20 transition-all shrink-0">
                                                    <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-5 transition-opacity" />
                                                    🍽️
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-start mb-1 gap-4">
                                                        <div className="min-w-0">
                                                            <h4 className="font-black text-sm md:text-md uppercase tracking-tight text-white italic font-geist-mono truncate">{item.name}</h4>
                                                            <p className={`text-[8px] md:text-[9px] font-black text-neutral-600 uppercase tracking-widest mt-1 ${direction === 'rtl' ? 'text-end' : 'text-start'}`}>
                                                                {item.category}
                                                            </p>
                                                        </div>
                                                        <span className="font-black text-base md:text-lg text-white font-geist-mono italic tracking-tighter shrink-0">${(item.calculatedPrice * item.quantity).toFixed(2)}</span>
                                                    </div>

                                                    {/* Modifiers Display */}
                                                    {Object.keys(item.selectedOptions).length > 0 && (
                                                        <div className={`flex flex-wrap gap-1.5 md:gap-2 mb-3 md:mb-4 mt-2 ${direction === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                                                            {Object.values(item.selectedOptions).flat().map(opt => (
                                                                <span key={opt.id} className="inline-block px-2 py-0.5 md:py-1 bg-white/5 text-neutral-500 text-[8px] md:text-[9px] font-black rounded-lg uppercase tracking-widest border border-white/5">
                                                                    + {opt.name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    <div className={`flex items-center gap-4 md:gap-6 mt-3 md:mt-4 ${direction === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                                                        <div className="flex items-center bg-white/5 rounded-lg md:rounded-xl border border-white/5 p-1 h-8 md:h-10">
                                                            <button onClick={() => updateQuantity(item.cartItemId, -1)} className="p-1 px-1.5 md:px-2 text-neutral-600 hover:text-white transition-colors">
                                                                <Minus className="w-3 md:w-4 h-3 md:h-4" />
                                                            </button>
                                                            <span className="w-6 md:w-8 text-center font-black text-[10px] md:text-xs font-geist-mono text-primary italic">{item.quantity}</span>
                                                            <button onClick={() => updateQuantity(item.cartItemId, 1)} className="p-1 px-1.5 md:px-2 text-primary hover:text-primary/70 transition-colors">
                                                                <Plus className="w-3 md:w-4 h-3 md:h-4" />
                                                            </button>
                                                        </div>
                                                        <button onClick={() => removeFromCart(item.cartItemId)} className="p-1.5 md:p-2 text-neutral-800 hover:text-red-500 hover:bg-red-500/5 rounded-lg md:rounded-xl transition-all opacity-100 md:opacity-0 group-hover:opacity-100">
                                                            <Trash2 className="w-4 md:w-5 h-4 md:h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </div>

                            <div className="p-6 md:p-10 border-t border-white/5 bg-white/[0.01] backdrop-blur-3xl space-y-6 md:space-y-8">
                                <div className="space-y-3 md:space-y-4">
                                    <div className="flex justify-between items-center text-[9px] md:text-[10px] font-black uppercase tracking-widest text-neutral-600">
                                        <span>Subtotal Accumulation</span>
                                        <span className="text-white font-geist-mono italic text-xs md:text-sm">${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[9px] md:text-[10px] font-black uppercase tracking-widest text-neutral-600">
                                        <span>System Protocol Tax (15%)</span>
                                        <span className="text-white font-geist-mono italic text-xs md:text-sm">${(subtotal * 0.15).toFixed(2)}</span>
                                    </div>
                                    <div className="h-px bg-white/5 mt-4 md:mt-6" />
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-[8px] md:text-[10px] font-black text-primary uppercase tracking-[0.3em] md:tracking-[0.4em] italic font-geist-mono">Total Payload</span>
                                        <span className="font-black text-3xl md:text-4xl text-white font-geist-mono italic tracking-tighter">${(subtotal * 1.15).toFixed(2)}</span>
                                    </div>
                                </div>
                                <Button
                                    variant="primary"
                                    className="w-full h-16 md:h-20 rounded-2xl md:rounded-[2rem] text-base md:text-lg font-black italic uppercase tracking-widest shadow-2xl shadow-primary/30 flex items-center justify-center"
                                    disabled={cart.length === 0 || isProcessing}
                                    onClick={executeOrder}
                                >
                                    {isProcessing ? 'SYNCHRONIZING...' : (editingOrderId ? 'UPDATE ORDER' : (t('pos.checkout') || 'EXECUTE TRANSACTION'))}
                                    {direction === 'rtl' ? <ChevronLeft className="w-5 md:w-6 h-5 md:h-6 mr-3" /> : <ChevronRight className="w-5 md:w-6 h-5 md:h-6 ml-3" />}
                                </Button>
                                <div className="flex items-center justify-center gap-2 md:gap-3">
                                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                    <span className="text-[8px] md:text-[9px] font-black text-neutral-600 uppercase tracking-widest text-center">End-to-End Encryption Protocol Active</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Customization Modal */}
            <ProductCustomizationModal
                product={customizingProduct}
                isOpen={!!customizingProduct}
                onClose={() => setCustomizingProduct(null)}
                onAddToCart={handleAddToCart}
                direction={direction}
                t={t}
            />

            {/* Floating Navigation Overlay */}
            {!isCartOpen && activeOrder ? (
                <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-40 px-4 md:px-6 w-full max-w-lg">
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ type: 'spring', damping: 20 }}
                        className="bg-black/90 border border-white/10 backdrop-blur-3xl rounded-[2rem] p-6 shadow-2xl overflow-hidden relative"
                    >
                        {!isConnected && (
                            <div className="absolute top-0 left-0 right-0 h-1 bg-red-500 animate-pulse" />
                        )}
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_#10B981]' : 'bg-red-500'}`} />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">
                                        {isConnected ? 'LIVE SYNC' : 'RECONNECTING...'}
                                    </span>
                                </div>
                                <h4 className="font-black text-white uppercase tracking-tighter text-xl italic font-geist-mono">
                                    {activeOrder.order_number || 'ORDER TRACKER'}
                                </h4>
                            </div>
                            {activeOrder.status === 'pending' && timeRemaining > 0 && (
                                <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-xl border border-primary/20 font-geist-mono font-black italic text-lg tabular-nums">
                                    {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                                </div>
                            )}
                        </div>

                        {/* Professional Timeline */}
                        <div className="relative mt-8 mb-6">
                            <div className="absolute top-2 left-4 right-4 h-1 bg-white/5 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-primary transition-all duration-1000 ease-out"
                                    style={{ 
                                        width: activeOrder.status === 'pending' ? '10%' : 
                                               activeOrder.status === 'accepted' ? '30%' :
                                               activeOrder.status === 'preparing' ? '50%' :
                                               activeOrder.status === 'ready' ? '80%' :
                                               activeOrder.status === 'delivered' ? '100%' : '0%'
                                    }}
                                />
                            </div>
                            
                            <div className="relative flex justify-between px-2 mt-4">
                                {['Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered'].map((step, idx) => {
                                    const statuses = ['pending', 'accepted', 'preparing', 'ready', 'delivered'];
                                    const currentIdx = statuses.indexOf(activeOrder.status);
                                    const isActive = idx <= currentIdx;
                                    const isCurrent = idx === currentIdx;
                                    
                                    return (
                                        <div key={step} className="flex flex-col items-center gap-2 w-12">
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center bg-black transition-colors duration-500 absolute -top-5 ${
                                                isActive ? 'border-primary' : 'border-white/10'
                                            }`}>
                                                {isActive && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                                            </div>
                                            <span className={`text-[8px] font-black uppercase tracking-widest text-center ${
                                                isCurrent ? 'text-primary' : isActive ? 'text-white' : 'text-neutral-600'
                                            }`}>
                                                {step}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {activeOrder.status === 'pending' && timeRemaining > 0 && (
                            <div className="flex gap-3 mt-6">
                                <Button 
                                    onClick={handleCancelOrder}
                                    variant="ghost" 
                                    className="flex-1 bg-white/5 hover:bg-red-500/10 hover:text-red-500 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest italic"
                                >
                                    Cancel Order
                                </Button>
                                <Button 
                                    onClick={handleEditOrder}
                                    variant="primary" 
                                    className="flex-1 rounded-2xl text-[10px] font-black uppercase tracking-widest italic"
                                >
                                    Modify Order
                                </Button>
                            </div>
                        )}
                    </motion.div>
                </div>
            ) : !isCartOpen && totalItems > 0 && (
                <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-40 px-4 md:px-6 w-full max-w-lg">
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ type: 'spring', damping: 20 }}
                    >
                        <Button
                            variant="primary"
                            className="w-full h-16 md:h-20 rounded-2xl md:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(255,122,0,0.5)] flex items-center justify-between px-6 md:px-10 border-2 border-white/20 backdrop-blur-2xl"
                            onClick={() => setIsCartOpen(true)}
                        >
                            <div className={`flex flex-col items-start leading-none ${direction === 'rtl' ? 'items-end' : 'items-start'}`}>
                                <span className="text-[8px] md:text-[9px] uppercase font-black opacity-60 tracking-widest mb-1 italic">Payload Synchronized</span>
                                <span className="font-black text-lg md:text-xl italic font-geist-mono tracking-tighter tabular-nums">
                                    {totalItems} {totalItems === 1 ? 'UNIT' : 'UNITS'} • ${(subtotal * 1.15).toFixed(2)}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 md:gap-4">
                                <div className="w-px h-8 md:h-10 bg-white/20" />
                                <div className="p-2 md:p-3 bg-black/20 rounded-lg md:rounded-xl">
                                    {direction === 'rtl' ? <ChevronLeft className="w-5 md:w-6 h-5 md:h-6 text-black" /> : <ChevronRight className="w-5 md:w-6 h-5 md:h-6 text-black" />}
                                </div>
                            </div>
                        </Button>
                    </motion.div>
                </div>
            )}

            {/* Sidebar Visual Accent */}
            <div className="fixed top-1/2 left-0 -translate-y-1/2 hidden xl:flex flex-col gap-10 opacity-10 pointer-events-none">
                <span className="text-[10px] font-black uppercase tracking-[1em] vertical-text">RESYSTEM NEURAL NETWORK V4.0</span>
                <div className="w-px h-40 bg-white/20 ml-2.5" />
            </div>
        </div>
    );

}
