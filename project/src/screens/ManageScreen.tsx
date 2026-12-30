import { useState } from 'react';
import type { Category, MenuItem } from '../types';
import { sanitizeText, uid } from '../lib/format';
import { Check, Pencil, Plus, Settings, Tag, Trash2, X } from 'lucide-react';

interface Props {
  categories: Category[];
  items: MenuItem[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddItem: (name: string, price: number, categoryId: string) => void;
  onEditItem: (item: MenuItem) => void;
  onDeleteItem: (id: string) => void;
}

export default function ManageScreen({
  categories, items,
  onAddCategory, onRenameCategory, onDeleteCategory,
  onAddItem, onEditItem, onDeleteItem,
}: Props) {
  const [tab, setTab] = useState<'items' | 'categories'>('items');
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCatId, setNewCatId] = useState('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCatId, setEditCatId] = useState('');

  const startEditItem = (item: MenuItem) => {
    setEditingItemId(item.id);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditCatId(item.categoryId);
  };

  const saveEditItem = () => {
    const item = items.find((i) => i.id === editingItemId);
    const price = Number(editPrice);
    if (!item || !editName.trim() || !Number.isFinite(price) || price < 0 || !editCatId) return;
    onEditItem({ ...item, name: sanitizeText(editName), price, categoryId: editCatId });
    setEditingItemId(null);
  };

  const addItem = () => {
    const price = Number(newPrice);
    const catId = newCatId || categories[0]?.id;
    if (!newName.trim() || !Number.isFinite(price) || price < 0 || !catId) return;
    onAddItem(sanitizeText(newName), price, catId);
    setNewName('');
    setNewPrice('');
  };

  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? '—';

  const inputCls = 'border border-gray-300 rounded-xl px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-gray-900';

  return (
    <div className="flex flex-col h-full">
      <div className="flex bg-white border-b border-gray-200">
        {(['items', 'categories'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3.5 text-base font-semibold capitalize transition-colors ${
              tab === t ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50/50' : 'text-gray-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tab === 'categories' && (
          <>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex gap-2">
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newCatName.trim()) {
                    onAddCategory(sanitizeText(newCatName));
                    setNewCatName('');
                  }
                }}
                placeholder="New category name"
                className={inputCls + ' flex-1'}
                maxLength={30}
              />
              <button
                onClick={() => {
                  if (newCatName.trim()) {
                    onAddCategory(sanitizeText(newCatName));
                    setNewCatName('');
                  }
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 font-semibold flex items-center gap-1 active:scale-95 transition-transform"
              >
                <Plus size={20} /> Add
              </button>
            </div>
            {categories.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex items-center justify-between gap-2">
                {editingCatId === c.id ? (
                  <>
                    <input
                      value={editCatName}
                      onChange={(e) => setEditCatName(e.target.value)}
                      className={inputCls + ' flex-1'}
                      maxLength={30}
                      autoFocus
                    />
                    <button
                      onClick={() => {
                        if (editCatName.trim()) onRenameCategory(c.id, sanitizeText(editCatName));
                        setEditingCatId(null);
                      }}
                      className="bg-emerald-600 text-white rounded-xl p-2.5"
                      aria-label="Save category name"
                    >
                      <Check size={20} />
                    </button>
                    <button onClick={() => setEditingCatId(null)} className="bg-gray-200 text-gray-700 rounded-xl p-2.5" aria-label="Cancel">
                      <X size={20} />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-2 font-semibold text-gray-900">
                      <Tag size={18} className="text-emerald-600" /> {c.name}
                      <span className="text-sm font-normal text-gray-400">
                        ({items.filter((i) => i.categoryId === c.id).length} items)
                      </span>
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setEditingCatId(c.id); setEditCatName(c.name); }}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl p-2.5 active:scale-95 transition-transform"
                        aria-label={`Edit ${c.name}`}
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => onDeleteCategory(c.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 rounded-xl p-2.5 active:scale-95 transition-transform"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </>
        )}

        {tab === 'items' && (
          <>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 space-y-3">
              <div className="flex gap-2">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Item name"
                  className={inputCls + ' flex-1'}
                  maxLength={40}
                />
                <input
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="₹ Price"
                  inputMode="decimal"
                  className={inputCls + ' w-28'}
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  className={inputCls + ' flex-1'}
                >
                  <option value="">Choose category…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button
                  onClick={addItem}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 font-semibold flex items-center gap-1 active:scale-95 transition-transform"
                >
                  <Plus size={20} /> Add
                </button>
              </div>
            </div>

            {items.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                {editingItemId === item.id ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inputCls + ' flex-1'} maxLength={40} />
                      <input
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value.replace(/[^0-9.]/g, ''))}
                        inputMode="decimal"
                        className={inputCls + ' w-28'}
                      />
                    </div>
                    <div className="flex gap-2">
                      <select value={editCatId} onChange={(e) => setEditCatId(e.target.value)} className={inputCls + ' flex-1'}>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <button onClick={saveEditItem} className="bg-emerald-600 text-white rounded-xl p-2.5" aria-label="Save item">
                        <Check size={20} />
                      </button>
                      <button onClick={() => setEditingItemId(null)} className="bg-gray-200 text-gray-700 rounded-xl p-2.5" aria-label="Cancel">
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">{catName(item.categoryId)}</p>
                      <p className="text-emerald-700 font-bold">₹{item.price}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditItem(item)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl p-2.5 active:scale-95 transition-transform"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 rounded-xl p-2.5 active:scale-95 transition-transform"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
