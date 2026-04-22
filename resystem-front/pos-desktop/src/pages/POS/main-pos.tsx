import { useState } from 'react';
import { Card } from '../../components/card';
import { Button } from '../../components/button';
import { Badge } from '../../components/badge';
import { X, Plus, Minus, Percent, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../store/useCart';
import { apiServices } from '../../services/api';
import { printReceipt } from '../../services/printHandler';

export function MainPOS() {
  const { t, direction } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('All');
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart } = useCart();

  const categories = ['All', 'Beverages', 'Main Dishes', 'Desserts', 'Appetizers', 'Sides'];

  const products = [
    { id: 1, name: 'Margherita Pizza', price: 12.99, category: 'Main Dishes' },
    { id: 2, name: 'Caesar Salad', price: 8.99, category: 'Appetizers' },
    { id: 3, name: 'Chocolate Cake', price: 6.50, category: 'Desserts' },
    { id: 4, name: 'Coca Cola', price: 2.50, category: 'Beverages' },
    { id: 5, name: 'Pasta Carbonara', price: 14.99, category: 'Main Dishes' },
    { id: 6, name: 'French Fries', price: 4.99, category: 'Sides' },
    { id: 7, name: 'Iced Coffee', price: 3.50, category: 'Beverages' },
    { id: 8, name: 'Tiramisu', price: 7.50, category: 'Desserts' },
    { id: 9, name: 'Garlic Bread', price: 5.99, category: 'Appetizers' },
    { id: 10, name: 'Burger', price: 11.99, category: 'Main Dishes' },
    { id: 11, name: 'Orange Juice', price: 3.00, category: 'Beverages' },
    { id: 12, name: 'Onion Rings', price: 5.50, category: 'Sides' },
  ];

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcessPayment = async () => {
    setIsProcessing(true);
    try {
      // Step 1: Sync with API
      await apiServices.syncOrder({ items: cart, total, tax });
      // Step 2: Trigger hardware print
      printReceipt();
      // Step 3: Clear and reset for next customer
      clearCart();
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
    <div className={`h-screen flex flex-col transition-all duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
      {/* Top Bar */}
      <div className="bg-[var(--card)] border-b border-[var(--border)] px-6 py-4">
        <div className={`flex items-center justify-between ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <div>
            <h2 className="font-bold text-lg">{t('main_pos.branch')}</h2>
            <p className="text-sm text-[var(--muted-foreground)]">{t('main_pos.cashier')}: John Doe</p>
          </div>
          <div className={`flex items-center gap-6 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className={direction === 'rtl' ? 'text-left' : 'text-right'}>
              <p className="text-sm text-[var(--muted-foreground)]">{t('main_pos.shift_time')}</p>
              <p className="font-semibold">03:24:15</p>
            </div>
            <div className={direction === 'rtl' ? 'text-left' : 'text-right'}>
              <p className="text-sm text-[var(--muted-foreground)]">{t('main_pos.current_time')}</p>
              <p className="font-semibold">14:30:45</p>
            </div>
          </div>
        </div>
      </div>

      <div className={`flex-1 flex overflow-hidden ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
        {/* Categories Sidebar */}
        <div className={`w-48 bg-[var(--card)] ${direction === 'rtl' ? 'border-l' : 'border-r'} border-[var(--border)] p-4 overflow-y-auto`}>
          <h3 className="font-semibold mb-4 text-sm text-[var(--muted-foreground)] uppercase tracking-wider">{t('main_pos.categories_label')}</h3>
          <div className="space-y-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`w-full text-start px-4 py-3 rounded-lg transition-all ${activeCategory === category
                  ? 'bg-[var(--primary)] text-white shadow-md'
                  : 'hover:bg-[var(--muted)]'
                  }`}
              >
                {category === 'All' ? t('pos.all_categories') : category}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 p-6 overflow-y-auto bg-[var(--background)]">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--primary)] hover:shadow-xl transition-all text-start group"
              >
                <div className="aspect-square bg-[var(--muted)] rounded-lg mb-4 flex items-center justify-center group-hover:bg-[var(--primary)]/10 transition-colors">
                  <span className="text-4xl group-hover:scale-110 transition-transform">🍽️</span>
                </div>
                <h3 className="font-semibold mb-1 line-clamp-2">{product.name}</h3>
                <p className="text-xl font-bold text-[var(--primary)]">${product.price.toFixed(2)}</p>
                <Badge variant="default" className="mt-2 text-[10px] uppercase font-bold tracking-tighter">{product.category}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Cart Panel */}
        <div className={`w-96 bg-[var(--card)] ${direction === 'rtl' ? 'border-r' : 'border-l'} border-[var(--border)] flex flex-col shadow-2xl z-10`}>
          <div className="p-6 border-b border-[var(--border)]">
            <h2 className="text-xl font-bold">{t('main_pos.current_order')}</h2>
            <p className="text-sm text-[var(--muted-foreground)]">{cart.length} {t('pos.items')}</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center text-[var(--muted-foreground)] py-12 opacity-50">
                <div className="w-16 h-16 bg-[var(--muted)] rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🛒</div>
                <p className="font-bold">{t('main_pos.no_items')}</p>
                <p className="text-sm mt-1">{t('main_pos.select_products')}</p>
              </div>
            ) : (
              cart.map((item) => (
                <Card key={item.id} className="p-4 border-2 border-transparent hover:border-[var(--primary)]/20 transition-all">
                  <div className={`flex items-start justify-between mb-3 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <h4 className="font-bold flex-1">{item.name}</h4>
                    <button onClick={() => removeFromCart(item.id)} className="text-[var(--danger)] hover:bg-[var(--danger)]/10 p-1 rounded-md transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className={`flex items-center justify-between ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <div className="flex items-center bg-[var(--muted)] rounded-lg p-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center font-bold">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <span className="font-black text-[var(--primary)]">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </Card>
              ))
            )}
          </div>

          <div className="border-t border-[var(--border)] p-6 bg-[var(--muted)]/20 space-y-4">
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" className="flex-1 font-bold">
                <Percent className={`w-4 h-4 ${direction === 'rtl' ? 'ml-2' : 'mr-2'}`} />
                {t('main_pos.discount')}
              </Button>
              <Button onClick={clearCart} variant="secondary" size="sm" className="flex-1 font-bold text-[var(--danger)] hover:bg-[var(--danger)]/10">
                <Trash2 className={`w-4 h-4 ${direction === 'rtl' ? 'ml-2' : 'mr-2'}`} />
                {t('main_pos.clear')}
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-medium text-[var(--muted-foreground)]">
                <span>{t('main_pos.subtotal')}</span>
                <span className="font-bold text-[var(--foreground)]">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-medium text-[var(--muted-foreground)]">
                <span>{t('main_pos.tax')} (10%)</span>
                <span className="font-bold text-[var(--foreground)]">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-2xl font-black pt-4 border-t-2 border-dashed border-[var(--border)]">
                <span>{t('main_pos.total')}</span>
                <span className="text-[var(--primary)]">${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={handleProcessPayment}
              variant="primary"
              size="lg"
              className="w-full h-14 text-lg font-black shadow-lg shadow-[var(--primary)]/20 rounded-xl"
              disabled={cart.length === 0 || isProcessing}
            >
              {isProcessing ? 'Processing...' : `${t('main_pos.process_payment')} - $${total.toFixed(2)}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
