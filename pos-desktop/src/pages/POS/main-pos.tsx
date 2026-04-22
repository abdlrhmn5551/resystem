import { useState, useEffect } from 'react';
import { Button } from '../../components/button';
import { Badge } from '../../components/badge';
import { ShoppingCart, Plus, Minus, Trash2, FolderTree, Search, Wallet, Banknote, Bell } from 'lucide-react';
import { IncomingOrders } from '../../components/incoming-orders';
import { CashDrawerModal } from '../../components/cash-drawer-modal';
import { ProductCustomizationModal } from '../../components/product-customization-modal';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../store/useCart';
import { apiServices } from '../../services/api';
import { printReceipt } from '../../services/printHandler';
import { toast } from 'sonner';

export function MainPOS() {
  const { t, direction } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  // const [loading, setLoading] = useState(true);
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart } = useCart();
  const [showIncomingOrders, setShowIncomingOrders] = useState(false);
  const [drawerModalMode, setDrawerModalMode] = useState<'status' | 'withdraw' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);

  const loadData = async () => {
    try {
      const [productsData, categoriesData] = await Promise.all([
        apiServices.products.getAll(),
        apiServices.categories.getAll()
      ]);
      setProducts(productsData);
      const catNames = ['All', ...categoriesData.map((c: any) => c.name)];
      setCategories(catNames);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      // loading state removed
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const [isProcessing, setIsProcessing] = useState(false);

  const handleAddToCartWithModifiers = (product: any, selectedOptions: any, calculatedPrice: number) => {
      const variantId = `${product.id}-${btoa(JSON.stringify(selectedOptions))}`;
      addToCart({
          ...product,
          id: variantId,
          original_id: product.id,
          price: calculatedPrice,
          options: selectedOptions,
          name: `${product.name} (Custom)`
      });
  };

  const handleProcessPayment = async () => {
    setIsProcessing(true);
    try {
      // Step 1: Sync with API
        const orderPayload = {
        items: cart.map(item => ({
          product_id: item.original_id || item.id,
          quantity: item.quantity,
          price: item.price,
          options: item.options ? Object.values(item.options).flat().map((opt:any) => ({ id: opt.id })) : undefined
        })),
        total_amount: total,
        tax_amount: tax,
        payment_method: 'cash'
      };
      await apiServices.orders.syncOrder(orderPayload);
      // Step 2: Trigger hardware print
      printReceipt();
      // Step 3: Clear and reset for next customer
      clearCart();
      toast.success(t('pos.order_success') || 'Order processed successfully');
    } catch (error) {
      console.error('Payment failed', error);
      alert('Payment processing failed. Please check connection.');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory);

  return (
    <div className={`h-screen flex flex-col bg-[var(--background)] transition-all duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
      {/* Top Bar - Refined */}
      <div className="bg-white border-b border-[var(--border)] px-8 py-4 shadow-sm z-20">
        <div className={`flex items-center justify-between ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase">{t('main_pos.branch')}</h2>
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                <Badge variant="secondary" className="rounded-md">JS</Badge>
                <span>{t('main_pos.cashier')}: John Doe</span>
              </div>
            </div>
          </div>

          <div className={`flex items-center gap-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
            
            <Button variant="outline" size="sm" onClick={() => setShowIncomingOrders(true)} className="flex items-center gap-2 border-[var(--border)] text-muted-foreground hover:text-primary">
              <Bell className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">Incoming Orders</span>
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => setDrawerModalMode('status')} className="flex items-center gap-2 border-[var(--border)] text-muted-foreground hover:text-primary">
              <Wallet className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">Drawer Status</span>
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => setDrawerModalMode('withdraw')} className="flex items-center gap-2 border-[var(--border)] text-muted-foreground hover:text-primary">
              <Banknote className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">Withdraw Cash</span>
            </Button>

            <div className="bg-secondary/50 px-4 py-2 rounded-xl flex items-center gap-3 border border-[var(--border)]/50">
              <div className="text-right">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-tighter opacity-70">{t('main_pos.shift_time')}</p>
                <p className="font-black text-primary font-mono leading-none">03:24:15</p>
              </div>
            </div>
            <div className="bg-secondary/50 px-4 py-2 rounded-xl flex items-center gap-3 border border-border/50">
              <div className="text-right">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-tighter opacity-70">{t('main_pos.current_time')}</p>
                <p className="font-black text-foreground font-mono leading-none">14:30:45</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`flex-1 flex overflow-hidden ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
        {/* Categories Sidebar - More Modern */}
        <div className={`w-36 bg-white ${direction === 'rtl' ? 'border-l' : 'border-r'} border-[var(--border)] py-6 flex flex-col items-center overflow-y-auto no-scrollbar shadow-inner`}>
          <h3 className="font-black mb-6 text-[10px] text-muted-foreground uppercase tracking-widest px-4 text-center">{t('main_pos.categories_label')}</h3>
          <div className="w-full px-3 space-y-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`w-full aspect-square flex flex-col items-center justify-center gap-2 rounded-2xl transition-all duration-300 group ${activeCategory === category
                  ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-105'
                  : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                  }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${activeCategory === category ? 'bg-white/20' : 'bg-secondary group-hover:bg-white shadow-inner'}`}>
                  <FolderTree className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-tighter text-center line-clamp-1 px-1">
                  {category === 'All' ? t('pos.all_categories') : category}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Products Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Search Header */}
          <div className="p-6 pb-2">
            <div className="relative group">
              <Search className={`absolute ${direction === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('pos.search_placeholder') || 'Quick search items...'}
                className={`w-full h-14 bg-white border-2 border-transparent rounded-2xl ${direction === 'rtl' ? 'pr-12 pl-6 text-right' : 'pl-12 pr-6 text-left'} text-lg font-medium shadow-sm transition-all focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none`}
              />
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto scrollbar-hide">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {filteredProducts
                .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((product) => {
                  const cartItem = cart.find(item => item.id === product.id);
                  const quantity = cartItem?.quantity || 0;

                  return (
                      <button
                      key={product.id}
                      onClick={() => {
                          if (product.optionGroups && product.optionGroups.length > 0) {
                              setSelectedProduct(product);
                          } else {
                              addToCart(product);
                          }
                      }}
                      className={`relative bg-white border-2 rounded-[2rem] p-5 flex flex-col h-full transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 ${quantity > 0 ? 'border-primary' : 'border-transparent shadow-md'}`}
                    >
                      {quantity > 0 && (
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary text-white rounded-xl flex items-center justify-center font-black text-sm shadow-lg shadow-primary/30 z-10 animate-in zoom-in-50">
                          {quantity}
                        </div>
                      )}
                      <div className="aspect-square bg-secondary/30 rounded-3xl mb-4 flex items-center justify-center group-hover:bg-primary/5 transition-colors overflow-hidden">
                        <span className="text-5xl group-hover:scale-125 transition-transform duration-500 drop-shadow-sm">🍽️</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-foreground text-sm mb-1 line-clamp-2 leading-tight group-hover:text-primary transition-colors">{product.name}</h3>
                        <p className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-tighter mb-2">{product.category}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-3 border-t border-secondary">
                        <span className="text-xl font-black text-primary">${product.price.toFixed(2)}</span>
                        <div className="w-8 h-8 rounded-xl bg-secondary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-all">
                          <Plus className="w-4 h-4" />
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Improved Cart Panel */}
        <div className={`w-[450px] bg-white ${direction === 'rtl' ? 'border-r' : 'border-l'} border-[var(--border)] flex flex-col shadow-[0_-10px_50px_rgba(0,0,0,0.1)] z-30`}>
          <div className="p-8 border-b border-[var(--border)] flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-foreground">{t('main_pos.current_order')}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="px-2 py-0 h-5 text-[10px] font-black uppercase">{cart.length} {t('pos.items')}</Badge>
                <span className="text-xs font-bold text-muted-foreground uppercase opacity-40">#POS-{Math.floor(Math.random() * 9000 + 1000)}</span>
              </div>
            </div>
            <Button onClick={clearCart} variant="ghost" size="sm" className="w-11 h-11 rounded-2xl text-destructive hover:bg-destructive/10">
              <Trash2 className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-4 no-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 pointer-events-none">
                <div className="w-24 h-24 bg-secondary rounded-[2.5rem] flex items-center justify-center mb-6">
                  <ShoppingCart className="w-10 h-10" />
                </div>
                <p className="text-xl font-black uppercase tracking-tight">{t('main_pos.no_items')}</p>
                <p className="text-sm font-bold mt-2">{t('main_pos.select_products')}</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="group relative bg-white border-2 border-secondary/50 rounded-3xl p-5 hover:border-primary/20 transition-all duration-300">
                  <div className="flex gap-4">
                    <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      🍽️
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-base text-foreground truncate pr-2">{item.name}</h4>
                        <span className="font-black text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center bg-secondary/80 rounded-xl p-1 gap-1">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white hover:shadow-sm text-foreground transition-all"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-10 text-center font-black text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white hover:shadow-sm text-foreground transition-all"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-xs font-black uppercase text-destructive/40 hover:text-destructive tracking-widest transition-colors pl-4"
                        >
                          {t('manage.delete')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-8 bg-white border-t-2 border-secondary/30 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-muted-foreground uppercase tracking-widest opacity-60 text-[10px]">{t('main_pos.subtotal')}</span>
                <span className="font-black text-foreground">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-muted-foreground uppercase tracking-widest opacity-60 text-[10px]">{t('main_pos.tax')} (10%)</span>
                <span className="font-black text-foreground">${tax.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t-2 border-dashed border-secondary flex justify-between items-center">
                <span className="text-sm font-black uppercase tracking-widest text-primary">{t('main_pos.total')}</span>
                <span className="text-4xl font-black text-primary tracking-tighter">${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={handleProcessPayment}
              variant="primary"
              disabled={cart.length === 0 || isProcessing}
              className="w-full h-16 rounded-[2rem] text-xl font-black uppercase tracking-tighter shadow-2xl shadow-primary/40 group overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              {isProcessing ? t('main_pos.processing') || 'Processing...' : t('main_pos.process_payment')}
            </Button>
          </div>
        </div>
      </div>

      <CashDrawerModal isOpen={!!drawerModalMode} onClose={() => setDrawerModalMode(null)} mode={drawerModalMode || 'status'} />
      <ProductCustomizationModal 
          product={selectedProduct} 
          isOpen={!!selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onAddToCart={handleAddToCartWithModifiers}
          direction={direction as 'ltr' | 'rtl'}
          t={t}
      />
      {showIncomingOrders && (
          <div className="fixed inset-y-0 right-0 w-96 bg-[var(--background)] border-l border-[var(--border)] shadow-2xl z-50 flex flex-col">
              <div className="p-4 border-b border-[var(--border)] flex justify-between items-center bg-[var(--card)]">
                  <h3 className="font-bold text-lg">Incoming Orders</h3>
                  <Button variant="ghost" size="sm" onClick={() => setShowIncomingOrders(false)}>Close</Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                  <IncomingOrders onUpdate={() => {}} />
              </div>
          </div>
      )}
    </div>
  );
}
