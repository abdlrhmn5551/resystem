import { useState, useMemo } from 'react';
import { Card, CardContent } from '../../components/card';
import { Button } from '../../components/button';
import {
    Search, ShoppingCart, Tag, ChevronRight, Minus, Plus, Trash2,
    Zap, CreditCard, Banknote, History, Settings, LogOut, Package,
    Menu as MenuIcon, X, ChevronLeft, RefreshCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useLanguage } from '../../context/LanguageContext';
import { api, type Product, type Category } from '../../lib/api';
import { useEffect } from 'react';


interface CartItem extends Product {
    quantity: number;
    options?: any[];
}

export function POSMain() {
    const { direction } = useLanguage();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const [categories, setCategories] = useState<string[]>(['All']);
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productsData, categoriesData] = await Promise.all([
                    api.products.getAll(),
                    api.categories.getAll()
                ]);
                setProducts(productsData);
                setCategories(['All', ...categoriesData.map((c: Category) => c.name)]);
            } catch (error) {
                toast.error('Failed to sync terminal nodes');
            }
        };
        fetchData();
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            (activeCategory === 'All' || p.category === activeCategory) &&
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [activeCategory, searchQuery, products]);

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        toast.info(`${product.name} added to cart`, { duration: 1000 });
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = subtotal * 0.15;
    const total = subtotal + tax;

    const [isProcessing, setIsProcessing] = useState(false);

    const executeTransaction = async () => {
        if (cart.length === 0) return;

        setIsProcessing(true);
        try {
            const orderData = {
                type: 'dine_in',
                total_amount: total,
                tax_amount: tax,
                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    price: item.price,
                    options: item.options || []
                }))
            };

            await api.orders.save(orderData);
            toast.success('Transaction Completed. Order Synchronized.');
            setCart([]);
            setIsCartOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Transaction Failure');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className={`flex h-screen bg-[#0B0B0B] text-white overflow-hidden selection:bg-primary/30 ${direction === 'rtl' ? 'font-cairo' : 'font-inter'}`}>
            {/* Left Sidebar - Hidden on mobile, drawer on small tablets, fixed on LG */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-20 bg-black border-r border-white/5 flex flex-col items-center py-8 gap-8 transition-transform duration-500 lg:static lg:translate-x-0
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                ${direction === 'rtl' ? 'right-0 border-l border-r-0 translate-x-full lg:translate-x-0' : 'left-0'}
            `}>
                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-black font-black italic text-xl shadow-lg shadow-primary/20">
                    RS
                </div>
                <div className="flex-1 flex flex-col gap-4">
                    {[
                        { icon: Zap, active: true },
                        { icon: History, active: false },
                        { icon: Settings, active: false }
                    ].map((item, i) => (
                        <button key={i} className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${item.active ? 'bg-primary/10 text-primary border border-primary/20' : 'text-neutral-600 hover:text-white hover:bg-white/5'}`}>
                            <item.icon className="w-6 h-6" />
                        </button>
                    ))}
                </div>
                <button className="w-12 h-12 rounded-xl flex items-center justify-center text-red-500 hover:bg-red-500/10 transition-all">
                    <LogOut className="w-6 h-6" />
                </button>

                {/* Mobile Close Button for Sidebar */}
                <button
                    onClick={() => setIsSidebarOpen(false)}
                    className="absolute top-4 -right-12 w-10 h-10 bg-black border border-white/10 rounded-xl flex lg:hidden items-center justify-center text-white"
                >
                    <X className="w-5 h-5" />
                </button>
            </aside>

            {/* Backdrop for Sidebar on Mobile */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Main Terminal Grid */}
            <main className="flex-1 flex flex-col min-w-0 bg-[#0B0B0B]">
                {/* Topbar */}
                <header className="h-20 lg:h-24 border-b border-white/5 flex items-center px-4 lg:px-10 justify-between bg-black/40 backdrop-blur-xl sticky top-0 z-30">
                    <div className="flex items-center gap-4 lg:gap-10 flex-1">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="w-10 h-10 lg:hidden flex items-center justify-center bg-white/5 rounded-xl border border-white/10"
                        >
                            <MenuIcon className="w-5 h-5 text-neutral-400" />
                        </button>
                        <h2 className="text-lg lg:text-2xl font-black italic tracking-tighter uppercase font-geist-mono whitespace-nowrap">
                            Terminal <span className="text-primary">04</span>
                        </h2>

                        <div className="relative w-full max-w-xs lg:max-w-md group hidden sm:block">
                            <Search className={`absolute ${direction === 'rtl' ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 w-4 lg:w-5 h-4 lg:h-5 text-neutral-600 group-focus-within:text-primary transition-colors`} />
                            <input
                                type="text"
                                placeholder="Probe inventory..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={`w-full h-10 lg:h-14 bg-white/5 border border-white/5 rounded-xl lg:rounded-2xl ${direction === 'rtl' ? 'pr-14 pl-6' : 'pl-14 pr-6'} text-xs lg:text-sm font-bold focus:border-primary/50 outline-none transition-all placeholder:text-neutral-700`}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 lg:gap-6 ml-4">
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="relative w-10 h-10 lg:hidden flex items-center justify-center bg-primary/10 rounded-xl border border-primary/20 text-primary"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            {cart.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-black text-[9px] font-black rounded-full flex items-center justify-center border-2 border-black">
                                    {cart.length}
                                </span>
                            )}
                        </button>

                        <div className="text-right hidden md:block">
                            <div className="text-[9px] lg:text-[10px] font-black text-neutral-600 uppercase tracking-widest">Protocol Active</div>
                            <div className="text-[10px] lg:text-xs font-black text-white italic">Super Admin Node</div>
                        </div>
                        <div className="hidden lg:flex w-12 h-12 rounded-[1.25rem] bg-white/5 border border-white/10 items-center justify-center">
                            <MenuIcon className="w-5 h-5 text-neutral-400" />
                        </div>
                    </div>
                </header>

                {/* Mobile Search - Only visible on very small screens */}
                <div className="p-4 sm:hidden bg-black/20">
                    <div className="relative w-full group">
                        <Search className={`absolute ${direction === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600 group-focus-within:text-primary transition-colors`} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={`w-full h-11 bg-white/5 border border-white/5 rounded-xl ${direction === 'rtl' ? 'pr-11 pl-4' : 'pl-11 pr-4'} text-xs font-bold outline-none transition-all`}
                        />
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 flex flex-col p-4 lg:p-10 gap-6 lg:gap-10 overflow-hidden">
                    {/* Categories Strip */}
                    <div className="flex gap-2 lg:gap-4 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`
                                    px-6 lg:px-8 h-10 lg:h-14 rounded-xl lg:rounded-2xl text-[10px] lg:text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border
                                    ${activeCategory === cat
                                        ? 'bg-primary text-black border-primary shadow-lg shadow-primary/20 italic'
                                        : 'bg-white/5 text-neutral-500 border-white/5 hover:border-white/10 hover:text-white'
                                    }
                                `}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Products Grid */}
                    <div className="flex-1 overflow-y-auto pr-1 no-scrollbar">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 lg:gap-6">
                            <AnimatePresence mode="popLayout">
                                {filteredProducts.map((product, idx) => (
                                    <motion.div
                                        key={product.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: idx * 0.02 }}
                                        className="group"
                                    >
                                        <Card
                                            variant="obsidian"
                                            onClick={() => addToCart(product)}
                                            className="h-full border-white/5 hover:border-primary/30 transition-all cursor-pointer overflow-hidden p-0 active:scale-[0.97]"
                                        >
                                            <div className="h-24 lg:h-32 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center relative">
                                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
                                                <Package className="w-10 lg:w-12 h-10 lg:h-12 text-neutral-800 group-hover:text-primary/20 transition-colors" />
                                                <div className="absolute top-3 right-3 px-2 lg:px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[9px] lg:text-[10px] font-black text-primary font-geist-mono italic">
                                                    ${Number(product.price).toFixed(2)}
                                                </div>
                                            </div>
                                            <CardContent className="p-4 lg:p-6 text-start">
                                                <h3 className="text-xs lg:text-sm font-black uppercase tracking-tight group-hover:text-primary transition-colors italic truncate">{product.name}</h3>
                                                <p className="text-[8px] lg:text-[10px] font-black text-neutral-600 uppercase tracking-widest mt-1 lg:mt-2">{product.category}</p>

                                                {/* Mobile Add Hint */}
                                                <div className="mt-4 flex lg:hidden items-center justify-between">
                                                    <span className="text-[10px] font-black text-neutral-700 uppercase italic">Add to cart</span>
                                                    <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                                        <Plus className="w-3.5 h-3.5" />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </main>

            {/* Cart Sidebar / Drawer */}
            <AnimatePresence>
                {isCartOpen && (
                    <div className="fixed inset-0 z-[60] lg:static lg:z-auto">
                        {/* Backdrop for Mobile Cart */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCartOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-xl lg:hidden"
                        />

                        <motion.aside
                            initial={{ x: direction === 'rtl' ? -400 : 400 }}
                            animate={{ x: 0 }}
                            exit={{ x: direction === 'rtl' ? -400 : 400 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className={`
                                absolute top-0 bottom-0 w-full max-w-sm bg-black border-l border-white/5 flex flex-col shadow-2xl transition-all
                                ${direction === 'rtl' ? 'left-0 border-r border-l-0' : 'right-0 border-l'}
                                lg:static lg:w-96 lg:translate-x-0
                            `}
                        >
                            <div className="p-6 lg:p-8 border-b border-white/5 flex items-center justify-between sticky top-0 bg-black z-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 lg:w-12 h-10 lg:h-12 bg-white/5 rounded-xl lg:rounded-2xl flex items-center justify-center text-primary border border-white/10">
                                        <ShoppingCart className="w-5 lg:w-6 h-5 lg:h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg lg:text-xl font-black italic tracking-tighter uppercase font-geist-mono">Registry</h2>
                                        <p className="text-[8px] lg:text-[9px] font-black text-neutral-600 uppercase tracking-widest">Active Orders</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsCartOpen(false)}
                                    className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center transition-all text-neutral-600 bg-white/5 lg:bg-transparent"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-4 lg:space-y-6 no-scrollbar">
                                {cart.length > 0 ? (
                                    <AnimatePresence mode="popLayout">
                                        {cart.map(item => (
                                            <motion.div
                                                layout
                                                key={item.id}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className={`flex gap-4 group ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}
                                            >
                                                <div className="w-12 lg:w-14 h-12 lg:h-14 bg-white/5 rounded-xl border border-white/5 flex items-center justify-center text-neutral-600 group-hover:border-primary/20 transition-all shrink-0">
                                                    <Tag className="w-5 lg:w-6 h-5 lg:h-6" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-start">
                                                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-tight text-white mb-1 truncate italic">{item.name}</h4>
                                                        <span className="text-[10px] font-black text-primary font-geist-mono ml-2 italic">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                                                    </div>
                                                    <div className={`flex items-center justify-between mt-2 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                                                        <div className="flex items-center gap-3 lg:gap-4 bg-white/5 px-2 lg:px-3 py-1.5 rounded-lg border border-white/5">
                                                            <button onClick={() => updateQuantity(item.id, -1)} className="text-neutral-500 hover:text-white transition-colors">
                                                                <Minus className="w-3 h-3" />
                                                            </button>
                                                            <span className="text-[9px] lg:text-[10px] font-black font-geist-mono text-white min-w-[12px] text-center">{item.quantity}</span>
                                                            <button onClick={() => updateQuantity(item.id, 1)} className="text-primary hover:text-primary/70 transition-colors">
                                                                <Plus className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                        <button onClick={() => removeFromCart(item.id)} className="text-neutral-700 hover:text-red-500 transition-colors p-2">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center opacity-20 py-20">
                                        <ShoppingCart className="w-16 h-16 mb-4" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">Registry Empty</p>
                                    </div>
                                )}
                            </div>

                            {/* Summary Panel */}
                            <div className="p-6 lg:p-8 bg-black/60 backdrop-blur-3xl border-t border-white/5 space-y-6 lg:space-y-8 sticky bottom-0">
                                <div className="space-y-3 lg:space-y-4">
                                    <div className="flex justify-between text-[9px] lg:text-[10px] font-black text-neutral-500 uppercase tracking-widest">
                                        <span>Core Yield</span>
                                        <span className="text-white font-geist-mono">${Number(subtotal).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-[9px] lg:text-[10px] font-black text-neutral-500 uppercase tracking-widest">
                                        <span>System Tax (15%)</span>
                                        <span className="text-white font-geist-mono">${Number(tax).toFixed(2)}</span>
                                    </div>
                                    <div className="h-px bg-white/5 my-2" />
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[9px] lg:text-[10px] font-black text-primary uppercase tracking-[0.2em] font-geist-mono italic">Total Payload</span>
                                        <span className="text-3xl lg:text-5xl font-black text-white italic tracking-tighter font-geist-mono">${Number(total).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <Button className="h-14 lg:h-16 rounded-xl lg:rounded-[1.25rem] bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 font-black uppercase tracking-widest text-[8px] lg:text-[9px] gap-2 hover:bg-indigo-500 hover:text-white transition-all shrink-0">
                                            <CreditCard className="w-4 h-4" /> Card
                                        </Button>
                                        <Button className="h-14 lg:h-16 rounded-xl lg:rounded-[1.25rem] bg-[#00FF5E]/10 border border-[#00FF5E]/20 text-[#00FF5E] font-black uppercase tracking-widest text-[8px] lg:text-[9px] gap-2 shrink-0">
                                            <Banknote className="w-5 h-5" /> Cash
                                        </Button>
                                    </div>
                                    <Button
                                        variant="primary"
                                        onClick={executeTransaction}
                                        disabled={isProcessing || cart.length === 0}
                                        className="h-16 lg:h-20 w-full rounded-xl lg:rounded-[1.25rem] font-black uppercase tracking-widest text-[10px] lg:text-xs gap-3 shadow-2xl shadow-primary/30 italic"
                                    >
                                        {isProcessing ? (
                                            <RefreshCcw className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <Zap className="w-5 h-5" />
                                        )}
                                        {isProcessing ? 'Processing...' : 'Execute Transaction'}
                                        {!isProcessing && (direction === 'rtl' ? <ChevronLeft className="w-4 h-4 ml-1" /> : <ChevronRight className="w-4 h-4 ml-1" />)}
                                    </Button>
                                </div>

                                <div className="hidden lg:flex items-center justify-center gap-3 opacity-20">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span className="text-[8px] font-black uppercase tracking-[0.3em]">Neural Encryption Enabled</span>
                                </div>
                            </div>
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            {/* Mobile Bottom Bar hint if cart is closed */}
            {!isCartOpen && cart.length > 0 && (
                <motion.div
                    initial={{ y: 100 }}
                    animate={{ y: 0 }}
                    className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 lg:hidden w-auto px-6"
                >
                    <Button
                        onClick={() => setIsCartOpen(true)}
                        variant="primary"
                        className="h-14 lg:h-16 rounded-[2rem] px-8 shadow-2xl shadow-primary/50 font-black uppercase tracking-widest text-[10px] italic flex items-center gap-4 border-2 border-white/20 whitespace-nowrap"
                    >
                        <ShoppingCart className="w-5 h-5" />
                        <span>Ready Payload: ${Number(total).toFixed(2)}</span>
                    </Button>
                </motion.div>
            )}
        </div>
    );
}
