import { useState, useEffect } from 'react';
import { Button } from '../../components/button';
import { Badge } from '../../components/badge';
import { ShoppingCart, Plus, Minus, Trash2, FolderTree, Search, Wallet, Banknote, Bell, X } from 'lucide-react';
import { IncomingOrders } from '../../components/incoming-orders';
import { CashDrawerModal } from '../../components/cash-drawer-modal';
import { ProductCustomizationModal } from '../../components/product-customization-modal';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../store/useCart';
import { apiServices } from '../../services/api';
import { printTickets } from '../../services/printHandler';
import { toast } from 'sonner';

import { ShiftHistory } from './shift-history';
import { EndShiftModal } from '../../components/end-shift-modal';
import { LogOut, History } from 'lucide-react';

export function MainPOS() {
  const { t, direction } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  // const [loading, setLoading] = useState(true);
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart } = useCart();
  const [showIncomingOrders, setShowIncomingOrders] = useState(false);
  const [showShiftHistory, setShowShiftHistory] = useState(false);
  const [showEndShift, setShowEndShift] = useState(false);
  const [drawerModalMode, setDrawerModalMode] = useState<'status' | 'withdraw' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [lastCompletedOrder, setLastCompletedOrder] = useState<any | null>(null);
  
  const user = JSON.parse(localStorage.getItem('pos_user') || '{}');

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

  useEffect(() => {
      if (lastCompletedOrder) {
          printTickets(lastCompletedOrder, 'both');
          clearCart();
      }
  }, [lastCompletedOrder]);

  const handleAddToCartWithModifiers = (product: any, selectedOptions: any, calculatedPrice: number, notes?: string) => {
      const variantId = `${product.id}-${btoa(JSON.stringify(selectedOptions))}`;
      addToCart({
          ...product,
          id: variantId,
          original_id: product.id,
          price: calculatedPrice,
          options: selectedOptions,
          notes: notes,
          ingredients: product.ingredients,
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
          options: item.options ? Object.values(item.options).flat().map((opt:any) => ({ id: opt.id })) : undefined,
          notes: item.notes
        })),
        total_amount: total,
        tax_amount: tax,
        payment_method: 'cash',
        source_type: 'pos_cashier'
      };
      const response = await apiServices.orders.syncOrder(orderPayload);
      
      setLastCompletedOrder({
          ...response.data,
          cartSnapshot: [...cart],
          subtotal: subtotal,
          tax: tax,
          total: total
      });
      
      toast.success(t('pos.order_success') || 'Order processed successfully');
    } catch (error: any) {
      console.error('Payment failed', error.response?.data || error);
      alert(`Payment processing failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory);

  if (showShiftHistory) {
    return <ShiftHistory onBack={() => setShowShiftHistory(false)} />;
  }

  return (
    <>
      {/* Thermal Receipt Print Layout (80mm width) */}
      <div className="hidden print:block w-[80mm] bg-white text-black p-4 font-mono mx-auto leading-tight" style={{ color: 'black' }}>
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-widest mb-1">{t('main_pos.branch') || 'RESYSTEM'}</h1>
          <p className="text-xs uppercase font-bold">123 Culinary Avenue, Tech District</p>
          <p className="text-xs font-bold mt-1">TRN: 10023456789</p>
          <p className="text-xs font-bold">Tel: +1 (555) 019-8372</p>
        </div>
        
        <div className="border-b-2 border-black border-dashed mb-4 pb-4 text-xs space-y-1 font-bold">
          <div className="flex justify-between">
            <span>Order No:</span>
            <span>{lastCompletedOrder?.order_number || `POS-${Math.floor(Math.random() * 9000 + 1000)}`}</span>
          </div>
          <div className="flex justify-between">
            <span>Date:</span>
            <span>{lastCompletedOrder?.created_at ? new Date(lastCompletedOrder.created_at).toLocaleString() : new Date().toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Cashier:</span>
            <span>{user?.name || 'John Doe'}</span>
          </div>
        </div>

        <table className="w-full text-sm mb-4 font-bold">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="text-left py-1 w-10">QTY</th>
              <th className="text-left py-1">ITEM</th>
              <th className="text-right py-1">AMT</th>
            </tr>
          </thead>
          <tbody className="align-top">
            {(lastCompletedOrder?.cartSnapshot || cart).map((item: any, i: number) => (
              <tr key={item.id || i} className="border-b border-gray-300/50">
                <td className="py-2">{item.quantity}</td>
                <td className="py-2 pr-2">
                  <div className="font-black">{item.name}</div>
                  {item.options && Object.values(item.options).flat().map((opt: any, idx: number) => (
                    <div key={idx} className="text-xs pl-2">+ {opt.name}</div>
                  ))}
                  {item.ingredients && item.ingredients.map((ing: any, idx: number) => (
                    <div key={`ing-${idx}`} className="text-xs pl-2">- {ing.name}</div>
                  ))}
                  {item.notes && (
                    <div className="text-xs pl-2 italic">Note: {item.notes}</div>
                  )}
                </td>
                <td className="py-2 text-right">${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="space-y-1 text-sm font-bold border-b-2 border-black border-dashed pb-4 mb-4">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>${(lastCompletedOrder?.subtotal || subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (10%)</span>
            <span>${(lastCompletedOrder?.tax || tax).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-black text-lg pt-2 mt-2 border-t-2 border-black">
            <span>TOTAL</span>
            <span>${(lastCompletedOrder?.total || total).toFixed(2)}</span>
          </div>
        </div>
        
        <div className="text-center text-xs font-bold space-y-1 mb-8">
          <p className="uppercase text-sm">Payment: CASH</p>
          <div className="mt-4 pt-4 flex flex-col items-center gap-2">
            <svg width="100" height="40" viewBox="0 0 100 40" preserveAspectRatio="none">
              <rect x="0" y="0" width="4" height="40" fill="black" />
              <rect x="6" y="0" width="2" height="40" fill="black" />
              <rect x="10" y="0" width="8" height="40" fill="black" />
              <rect x="20" y="0" width="4" height="40" fill="black" />
              <rect x="28" y="0" width="2" height="40" fill="black" />
              <rect x="34" y="0" width="6" height="40" fill="black" />
              <rect x="44" y="0" width="2" height="40" fill="black" />
              <rect x="48" y="0" width="8" height="40" fill="black" />
              <rect x="60" y="0" width="4" height="40" fill="black" />
              <rect x="68" y="0" width="2" height="40" fill="black" />
              <rect x="74" y="0" width="8" height="40" fill="black" />
              <rect x="86" y="0" width="4" height="40" fill="black" />
              <rect x="94" y="0" width="6" height="40" fill="black" />
            </svg>
            <p className="tracking-[0.2em]">{lastCompletedOrder?.order_number || '123456789'}</p>
          </div>
          <p className="mt-4 text-[10px] italic">Thank you for your visit!</p>
          <p className="text-[10px]">Powered by ReSystem POS</p>
        </div>
      </div>

      <div className={`print:hidden h-screen flex flex-col bg-[var(--background)] transition-all duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
        {/* Top Bar - Premium Glassmorphic */}
        <div className="glass border-b border-white/5 px-8 py-4 z-20 sticky top-0 backdrop-blur-3xl">
        <div className={`flex items-center justify-between ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(255,122,0,0.3)]">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase text-white drop-shadow-md">{t('main_pos.branch')}</h2>
              <div className="flex items-center gap-2 text-xs font-bold text-white/50 uppercase tracking-widest">
                <Badge variant="secondary" className="rounded-md bg-white/10 text-white border-white/5">JS</Badge>
                <span>{t('main_pos.cashier')}: {user?.name || 'John Doe'}</span>
              </div>
            </div>
          </div>

          <div className={`flex items-center gap-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
            
            <Button variant="outline" size="sm" onClick={() => setShowShiftHistory(true)} className="flex items-center gap-2 glass text-white/70 hover:text-white hover:bg-white/10 border-white/10 transition-all">
              <History className="w-4 h-4 text-primary" />
              <span className="font-bold text-xs uppercase">Shift History</span>
            </Button>

            <Button variant="outline" size="sm" onClick={() => setShowIncomingOrders(true)} className="flex items-center gap-2 glass text-white/70 hover:text-white hover:bg-white/10 border-white/10 transition-all">
              <Bell className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">Orders</span>
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => setDrawerModalMode('status')} className="flex items-center gap-2 glass text-white/70 hover:text-white hover:bg-white/10 border-white/10 transition-all">
              <Wallet className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">Drawer</span>
            </Button>
            
            <Button variant="outline" size="sm" onClick={() => setDrawerModalMode('withdraw')} className="flex items-center gap-2 glass text-white/70 hover:text-white hover:bg-white/10 border-white/10 transition-all">
              <Banknote className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">Withdraw</span>
            </Button>

            <Button variant="outline" size="sm" onClick={() => setShowEndShift(true)} className="flex items-center gap-2 glass bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border-red-500/20 transition-all">
              <LogOut className="w-4 h-4" />
              <span className="font-bold text-xs uppercase">End Shift</span>
            </Button>

            <div className="glass px-4 py-2 rounded-xl flex items-center gap-3 border border-white/5 shadow-inner">
              <div className="text-right">
                <p className="text-[10px] font-black text-white/50 uppercase tracking-tighter opacity-70">{t('main_pos.current_time')}</p>
                <p className="font-black text-white font-mono leading-none">14:30:45</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`flex-1 flex overflow-hidden ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
        {/* Categories Sidebar - Dark Glass */}
        <div className={`w-[120px] glass-panel ${direction === 'rtl' ? 'border-l' : 'border-r'} border-white/5 py-6 flex flex-col items-center overflow-y-auto no-scrollbar relative z-10`}>
          <h3 className="font-black mb-6 text-[10px] text-white/40 uppercase tracking-widest px-4 text-center">{t('main_pos.categories_label')}</h3>
          <div className="w-full px-4 space-y-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`w-full aspect-square flex flex-col items-center justify-center gap-2 rounded-[2rem] transition-all duration-300 group relative ${activeCategory === category
                  ? 'bg-gradient-to-br from-primary to-accent text-white shadow-[0_10px_20px_rgba(255,122,0,0.3)] scale-105'
                  : 'glass text-white/60 hover:bg-white/10 hover:text-white hover:scale-105'
                  }`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${activeCategory === category ? 'bg-white/20 shadow-inner' : 'bg-white/5 group-hover:bg-white/20'}`}>
                  <FolderTree className={`w-5 h-5 ${activeCategory === category ? 'text-white' : 'text-white/70 group-hover:text-white'}`} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-tighter text-center line-clamp-1 px-1">
                  {category === 'All' ? t('pos.all_categories') : category}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Products Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[var(--background)]">
          {/* Search Header */}
          <div className="p-6 pb-2">
            <div className="relative group">
              <Search className={`absolute ${direction === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 w-6 h-6 text-white/40 group-focus-within:text-primary transition-colors`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('pos.search_placeholder') || 'Quick search items...'}
                className={`w-full h-16 glass border-white/5 rounded-[2rem] ${direction === 'rtl' ? 'pr-16 pl-6 text-right' : 'pl-16 pr-6 text-left'} text-lg font-medium shadow-sm transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/10 outline-none text-white placeholder:text-white/30`}
              />
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto no-scrollbar">
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts
                .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((product) => {
                  const cartItem = cart.find(item => item.id === product.id);
                  const quantity = cartItem?.quantity || 0;

                  return (
                      <button
                      key={product.id}
                      onClick={() => {
                          if ((product.optionGroups && product.optionGroups.length > 0) || (product.ingredients && product.ingredients.length > 0)) {
                              setSelectedProduct(product);
                          } else {
                              addToCart(product);
                          }
                      }}
                      className={`relative glass-panel rounded-[2.5rem] p-5 flex flex-col h-full transition-all duration-300 group hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(255,122,0,0.15)] ${quantity > 0 ? 'border-primary/50 ring-2 ring-primary/20' : 'border-white/5'}`}
                    >
                      {quantity > 0 && (
                        <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-br from-primary to-accent text-white rounded-2xl flex items-center justify-center font-black text-lg shadow-[0_10px_20px_rgba(255,122,0,0.4)] z-10 animate-in zoom-in">
                          {quantity}
                        </div>
                      )}
                      {product.image ? (
                          <div className="w-full aspect-square rounded-[2rem] mb-4 overflow-hidden bg-black/20 group-hover:shadow-inner transition-all">
                              <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          </div>
                      ) : (
                          <div className="w-full aspect-square bg-white/5 rounded-[2rem] mb-4 flex items-center justify-center group-hover:bg-white/10 transition-colors overflow-hidden border border-white/5">
                            <span className="text-6xl group-hover:scale-125 transition-transform duration-500 drop-shadow-2xl">🍽️</span>
                          </div>
                      )}
                      
                      <div className="flex-1 text-left w-full">
                        <h3 className="font-bold text-white text-base mb-1 line-clamp-2 leading-tight group-hover:text-primary transition-colors">{product.name}</h3>
                        <p className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-3">{product.category}</p>
                      </div>
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5 w-full">
                        <span className="text-2xl font-black text-white drop-shadow-md">${product.price.toFixed(2)}</span>
                        <div className="w-10 h-10 rounded-[1rem] glass border-white/10 text-white group-hover:bg-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,122,0,0.5)] flex items-center justify-center transition-all duration-300">
                          <Plus className="w-5 h-5" />
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Improved Cart Panel - Glassmorphic */}
        <div className={`w-[450px] glass-panel ${direction === 'rtl' ? 'border-r' : 'border-l'} border-white/5 flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.5)] z-30 relative`}>
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white drop-shadow-md">{t('main_pos.current_order')}</h2>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="primary" className="px-3 py-1 h-6 text-[10px] font-black uppercase bg-primary text-white border-none shadow-[0_0_10px_rgba(255,122,0,0.5)]">{cart.length} {t('pos.items')}</Badge>
                <span className="text-xs font-bold text-white/30 uppercase tracking-widest">#POS-{Math.floor(Math.random() * 9000 + 1000)}</span>
              </div>
            </div>
            <Button onClick={clearCart} variant="ghost" size="sm" className="w-12 h-12 rounded-[1rem] text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
              <Trash2 className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-40 pointer-events-none">
                <div className="w-32 h-32 glass rounded-[3rem] flex items-center justify-center mb-6 shadow-inner border-white/5">
                  <ShoppingCart className="w-12 h-12 text-white/50" />
                </div>
                <p className="text-2xl font-black uppercase tracking-tight text-white drop-shadow-md">{t('main_pos.no_items')}</p>
                <p className="text-sm font-bold mt-2 text-white/50">{t('main_pos.select_products')}</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="group relative glass border-white/5 rounded-[2rem] p-4 hover:border-primary/30 hover:bg-white/5 transition-all duration-300">
                  <div className="flex gap-4">
                    <div className="w-[72px] h-[72px] bg-black/40 rounded-[1.5rem] flex items-center justify-center text-3xl group-hover:scale-105 transition-transform overflow-hidden shadow-inner">
                      {item.image ? <img src={item.image} className="w-full h-full object-cover" /> : '🍽️'}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex flex-col">
                          <span className="font-bold text-white group-hover:text-primary transition-colors">{item.name}</span>
                          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">{item.category}</span>
                          
                          {/* Modifiers & Notes */}
                          {(item.options || (item.ingredients && item.ingredients.length > 0)) && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {item.ingredients && item.ingredients.map((ing: any, idx: number) => (
                                <span key={`ing-${idx}`} className="px-1.5 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary text-[9px] font-bold uppercase tracking-widest whitespace-nowrap">
                                  • {ing.name}
                                </span>
                              ))}
                              {item.options && Object.values(item.options).flat().map((opt: any, idx: number) => (
                                <span key={`opt-${idx}`} className="px-1.5 py-0.5 rounded border border-white/5 bg-white/5 text-[9px] font-bold text-neutral-400 uppercase tracking-widest whitespace-nowrap">
                                  + {opt.name}
                                </span>
                              ))}
                            </div>
                          )}
                          {item.notes && (
                            <div className="mt-1.5 px-2 py-1 bg-primary/10 border border-primary/20 rounded-md">
                               <span className="text-[10px] font-black text-primary uppercase tracking-widest italic flex items-center gap-1">
                                   <Search className="w-3 h-3" /> {item.notes}
                               </span>
                            </div>
                          )}
                        </div>
                        <span className="font-black text-primary drop-shadow-md text-lg">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center glass border-white/10 rounded-[1rem] p-1 gap-1">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/20 text-white transition-all"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-black text-sm text-white">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/20 text-white transition-all"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-[10px] font-black uppercase text-red-400/50 hover:text-red-400 tracking-widest transition-colors pl-4"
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

          <div className="p-8 glass-panel border-t border-white/10 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-white/50 uppercase tracking-widest text-[10px]">{t('main_pos.subtotal')}</span>
                <span className="font-black text-white">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-white/50 uppercase tracking-widest text-[10px]">{t('main_pos.tax')} (10%)</span>
                <span className="font-black text-white">${tax.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t border-white/10 border-dashed flex justify-between items-center">
                <span className="text-sm font-black uppercase tracking-widest text-primary drop-shadow-md">{t('main_pos.total')}</span>
                <span className="text-[2.5rem] font-black text-transparent bg-clip-text bg-gradient-to-br from-primary to-accent tracking-tighter drop-shadow-lg">${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={handleProcessPayment}
              disabled={cart.length === 0 || isProcessing}
              className="w-full h-16 rounded-[2rem] text-xl font-black uppercase tracking-widest shadow-[0_10px_30px_rgba(255,122,0,0.4)] group relative overflow-hidden bg-gradient-to-r from-primary to-accent text-white border-none disabled:opacity-50 disabled:shadow-none transition-all hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 drop-shadow-md">
                {isProcessing ? t('main_pos.processing') || 'Processing...' : t('main_pos.process_payment')}
              </span>
            </Button>
          </div>
        </div>
      </div>

      <CashDrawerModal isOpen={!!drawerModalMode} onClose={() => setDrawerModalMode(null)} mode={drawerModalMode || 'status'} />
      <EndShiftModal isOpen={showEndShift} onClose={() => setShowEndShift(false)} />
      <ProductCustomizationModal 
          product={selectedProduct} 
          isOpen={!!selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onAddToCart={handleAddToCartWithModifiers}
          direction={direction as 'ltr' | 'rtl'}
          t={t}
      />
      {showIncomingOrders && (
          <div className="fixed inset-y-0 right-0 w-96 glass-panel border-l border-white/5 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] z-50 flex flex-col animate-in slide-in-from-right-full">
              <div className="p-6 border-b border-white/5 flex justify-between items-center glass">
                  <h3 className="font-black text-xl text-white drop-shadow-md">Incoming Orders</h3>
                  <Button variant="ghost" size="sm" className="w-10 h-10 rounded-xl glass hover:bg-white/10 text-white" onClick={() => setShowIncomingOrders(false)}>
                    <X className="w-5 h-5" />
                  </Button>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar">
                  <IncomingOrders onUpdate={() => {}} />
              </div>
          </div>
      )}
      </div>
    </>
  );
}
