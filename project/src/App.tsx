import { useEffect, useState } from 'react';
import type { CartLine, Category, MenuItem, Order, OrderType, ShopSettings, Variant } from './types';
import {
  loadCategories, loadItems, loadOrders, loadSettings,
  saveCategories, saveItems, saveOrders, saveSettings,
} from './lib/storage';
import { nextTokenNumber, tokenCode, todayKey, takeawayCharge, uid } from './lib/format';
import { printToken } from './lib/print';
import { useBackup } from './lib/backup';
import OrderScreen from './screens/OrderScreen';
import CartScreen from './screens/CartScreen';
import PaymentScreen from './screens/PaymentScreen';
import ManageScreen from './screens/ManageScreen';
import HistoryScreen from './screens/HistoryScreen';
import SettingsScreen from './screens/SettingsScreen';
import BackupScreen from './screens/BackupScreen';
import SyncBadge from './components/SyncBadge';
import { CheckCircle2, Cloud, History, Home, Package, Settings as SettingsIcon } from 'lucide-react';

type Screen = 'order' | 'cart' | 'payment' | 'manage' | 'history' | 'settings' | 'backup';

function App() {
  const [screen, setScreen] = useState<Screen>('order');
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());
  const [items, setItems] = useState<MenuItem[]>(() => loadItems());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [settings, setSettings] = useState<ShopSettings>(() => loadSettings());
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('Dine-in');
  const [lastToken, setLastToken] = useState<string | null>(null);

  useEffect(() => { saveCategories(categories); }, [categories]);
  useEffect(() => { saveItems(items); }, [items]);
  useEffect(() => { saveOrders(orders); }, [orders]);
  useEffect(() => { saveSettings(settings); }, [settings]);

  const backup = useBackup();
  useEffect(() => { backup.markDirty(); }, [categories, items, orders, settings]); // eslint-disable-line react-hooks/exhaustive-deps

  const addLine = (item: MenuItem, variant: Variant) => {
    const key = `${item.id}::${variant.id}`;
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, {
        key,
        itemId: item.id,
        variantId: variant.id,
        name: item.name,
        variantName: variant.name,
        price: variant.price,
        qty: 1,
      }];
    });
  };

  const removeLineQty = (itemId: string, variantId: string) => {
    const key = `${itemId}::${variantId}`;
    setCart((prev) =>
      prev.map((l) => (l.key === key ? { ...l, qty: l.qty - 1 } : l)).filter((l) => l.qty > 0),
    );
  };

  const incLine = (line: CartLine) => {
    setCart((prev) => prev.map((l) => (l.key === line.key ? { ...l, qty: l.qty + 1 } : l)));
  };

  const decLine = (line: CartLine) => {
    setCart((prev) =>
      prev.map((l) => (l.key === line.key ? { ...l, qty: l.qty - 1 } : l)).filter((l) => l.qty > 0),
    );
  };

  const removeLine = (line: CartLine) => {
    setCart((prev) => prev.filter((l) => l.key !== line.key));
  };

  const confirmPayment = (paymentMethod: string) => {
    const subtotal = cart.reduce((s, l) => s + l.qty * l.price, 0);
    const charge = orderType === 'Takeaway'
      ? takeawayCharge(subtotal, settings.takeawayChargeType, settings.takeawayChargeValue)
      : 0;
    const n = nextTokenNumber(orders);
    const order: Order = {
      id: uid(),
      tokenNumber: n,
      tokenCode: tokenCode(n),
      dateISO: new Date().toISOString(),
      lines: cart,
      orderType,
      subtotal,
      takeawayCharge: charge,
      total: subtotal + charge,
      paymentMethod,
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
    const msg = count > 0 ? `Delete this category and its ${count} item(s)?` : 'Delete this category?';
    if (!window.confirm(msg)) return;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.filter((i) => i.categoryId !== id));
  };

  const deleteItem = (id: string) => {
    if (!window.confirm('Delete this item?')) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    setCart((prev) => prev.filter((l) => l.itemId !== id));
  };

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, available: !i.available } : i)));
  };

  const toggleVariant = (itemId: string, variantId: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === itemId
          ? { ...i, variants: i.variants.map((v) => (v.id === variantId ? { ...v, available: !v.available } : v)) }
          : i,
      ),
    );
  };

  const handleRestore = (data: {
    orders: Order[];
    categories: Category[];
    items: MenuItem[];
    settings: Partial<ShopSettings> | null;
  }) => {
    if (data.categories.length > 0) setCategories(data.categories);
    if (data.items.length > 0) setItems(data.items);
    if (data.orders.length > 0) setOrders(data.orders);
    if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
  };

  const navItems: { key: Screen; icon: typeof Home; label: string }[] = [
    { key: 'order', icon: Home, label: 'Order' },
    { key: 'manage', icon: Package, label: 'Manage' },
    { key: 'history', icon: History, label: 'History' },
    { key: 'backup', icon: Cloud, label: 'Backup' },
    { key: 'settings', icon: SettingsIcon, label: 'Settings' },
  ];

  const showNav = screen !== 'cart' && screen !== 'payment';
  const orderTypeToggleOn = settings.dineInEnabled && settings.takeawayEnabled;
  const effectiveOrderType: OrderType = orderTypeToggleOn
    ? (settings.takeawayEnabled ? orderType : 'Dine-in')
    : settings.dineInEnabled ? 'Dine-in' : 'Takeaway';

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-900">
      <header className="bg-emerald-700 text-white px-4 py-3 flex items-center justify-between shadow-md gap-2">
        <h1 className="text-xl font-extrabold tracking-tight truncate">{settings.name}</h1>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs bg-white/15 rounded-full px-3 py-1">{todayKey()}</span>
          <SyncBadge
            status={backup.status}
            pending={backup.pending}
            onSyncNow={backup.syncNow}
          />
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        {screen === 'order' && (
          <OrderScreen
            items={items}
            cart={cart}
            settings={settings}
            orderType={effectiveOrderType}
            onChangeOrderType={setOrderType}
            onAdd={addLine}
            onRemoveVariant={(item, variant) => removeLineQty(item.id, variant.id)}
            onViewCart={() => setScreen('cart')}
          />
        )}
        {screen === 'cart' && (
          <CartScreen
            cart={cart}
            settings={settings}
            orderType={effectiveOrderType}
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
            settings={settings}
            orderType={effectiveOrderType}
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
            onAddItem={(name, categoryId, variants) =>
              setItems((p) => [...p, { id: uid(), name, categoryId, variants, available: true }])}
            onEditItem={(item) => setItems((p) => p.map((i) => (i.id === item.id ? item : i)))}
            onToggleItem={toggleItem}
            onDeleteItem={deleteItem}
            onToggleVariant={toggleVariant}
          />
        )}
        {screen === 'history' && <HistoryScreen orders={orders} settings={settings} />}
        {screen === 'backup' && <BackupScreen backup={backup} onRestore={handleRestore} />}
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
