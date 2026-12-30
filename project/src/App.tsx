import { useEffect, useState } from 'react';
import type { CartLine, Category, MenuItem, Order, PaymentType, ShopSettings } from './types';
import {
  loadCategories, loadItems, loadOrders, loadSettings,
  saveCategories, saveItems, saveOrders, saveSettings,
} from './lib/storage';
import { nextTokenNumber, tokenCode, todayKey, uid } from './lib/format';
import { printToken } from './lib/print';
import OrderScreen from './screens/OrderScreen';
import CartScreen from './screens/CartScreen';
import PaymentScreen from './screens/PaymentScreen';
import ManageScreen from './screens/ManageScreen';
import HistoryScreen from './screens/HistoryScreen';
import SettingsScreen from './screens/SettingsScreen';
import { CheckCircle2, History, Home, Package, Settings as SettingsIcon } from 'lucide-react';

type Screen = 'order' | 'cart' | 'payment' | 'manage' | 'history' | 'settings';

function App() {
  const [screen, setScreen] = useState<Screen>('order');
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());
  const [items, setItems] = useState<MenuItem[]>(() => loadItems());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [settings, setSettings] = useState<ShopSettings>(() => loadSettings());
  const [cart, setCart] = useState<CartLine[]>([]);
  const [lastToken, setLastToken] = useState<string | null>(null);

  useEffect(() => { saveCategories(categories); }, [categories]);
  useEffect(() => { saveItems(items); }, [items]);
  useEffect(() => { saveOrders(orders); }, [orders]);

  const addItemToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.itemId === item.id);
      if (existing) {
        return prev.map((l) => (l.itemId === item.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { itemId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const removeItemFromCart = (item: MenuItem) => {
    setCart((prev) =>
      prev
        .map((l) => (l.itemId === item.id ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0),
    );
  };

  const incLine = (line: CartLine) => {
    setCart((prev) => prev.map((l) => (l.itemId === line.itemId ? { ...l, qty: l.qty + 1 } : l)));
  };

  const decLine = (line: CartLine) => {
    setCart((prev) =>
      prev
        .map((l) => (l.itemId === line.itemId ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0),
    );
  };

  const removeLine = (line: CartLine) => {
    setCart((prev) => prev.filter((l) => l.itemId !== line.itemId));
  };

  const confirmPayment = (paymentType: PaymentType) => {
    const n = nextTokenNumber(orders);
    const order: Order = {
      id: uid(),
      tokenNumber: n,
      tokenCode: tokenCode(n),
      dateISO: new Date().toISOString(),
      lines: cart,
      total: cart.reduce((s, l) => s + l.qty * l.price, 0),
      paymentType,
    };
    setOrders((prev) => [...prev, order]);
    printToken(order, settings);
    setLastToken(order.tokenCode);
    setCart([]);
    setScreen('order');
    setTimeout(() => setLastToken(null), 4000);
  };

  const deleteCategory = (id: string) => {
    const count = items.filter((i) => i.categoryId === id).length;
    const msg = count > 0
      ? `Delete this category and its ${count} item(s)?`
      : 'Delete this category?';
    if (!window.confirm(msg)) return;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.filter((i) => i.categoryId !== id));
  };

  const deleteItem = (id: string) => {
    if (!window.confirm('Delete this item?')) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    setCart((prev) => prev.filter((l) => l.itemId !== id));
  };

  const navItems: { key: Screen; icon: typeof Home; label: string }[] = [
    { key: 'order', icon: Home, label: 'Order' },
    { key: 'manage', icon: Package, label: 'Manage' },
    { key: 'history', icon: History, label: 'History' },
    { key: 'settings', icon: SettingsIcon, label: 'Settings' },
  ];

  const showNav = screen !== 'cart' && screen !== 'payment';

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-900">
      <header className="bg-emerald-700 text-white px-4 py-3 flex items-center justify-between shadow-md">
        <h1 className="text-xl font-extrabold tracking-tight">{settings.name}</h1>
        <span className="text-xs bg-white/15 rounded-full px-3 py-1">{todayKey()}</span>
      </header>

      <main className="flex-1 overflow-hidden">
        {screen === 'order' && (
          <OrderScreen
            categories={categories}
            items={items}
            cart={cart}
            onAdd={addItemToCart}
            onRemove={removeItemFromCart}
            onViewCart={() => setScreen('cart')}
          />
        )}
        {screen === 'cart' && (
          <CartScreen
            cart={cart}
            onInc={incLine}
            onDec={decLine}
            onRemoveLine={removeLine}
            onBack={() => setScreen('order')}
            onProceed={() => setScreen('payment')}
          />
        )}
        {screen === 'payment' && (
          <PaymentScreen
            cart={cart}
            onBack={() => setScreen('cart')}
            onConfirm={confirmPayment}
          />
        )}
        {screen === 'manage' && (
          <ManageScreen
            categories={categories}
            items={items}
            onAddCategory={(name) => setCategories((p) => [...p, { id: uid(), name }])}
            onRenameCategory={(id, name) =>
              setCategories((p) => p.map((c) => (c.id === id ? { ...c, name } : c)))}
            onDeleteCategory={deleteCategory}
            onAddItem={(name, price, categoryId) =>
              setItems((p) => [...p, { id: uid(), name, price, categoryId, available: true }])}
            onEditItem={(item) => setItems((p) => p.map((i) => (i.id === item.id ? item : i)))}
            onDeleteItem={deleteItem}
          />
        )}
        {screen === 'history' && <HistoryScreen orders={orders} settings={settings} />}
        {screen === 'settings' && <SettingsScreen settings={settings} onChange={setSettings} />}
      </main>

      {showNav && (
        <nav className="bg-white border-t border-gray-200 flex">
          {navItems.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setScreen(key)}
              className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 text-xs font-semibold transition-colors ${
                screen === key ? 'text-emerald-700' : 'text-gray-400'
              }`}
            >
              <Icon size={24} />
              {label}
            </button>
          ))}
        </nav>
      )}

      {lastToken && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-lg font-bold z-50">
          <CheckCircle2 size={22} /> Order placed — Token {lastToken}
        </div>
      )}
    </div>
  );
}

export default App;
