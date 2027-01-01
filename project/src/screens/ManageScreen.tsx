import { useState } from 'react';
import type { Category, MenuItem, Variant } from '../types';
import { sanitizeText, uid } from '../lib/format';
import { Check, ChevronDown, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';

interface Props {
  categories: Category[];
  items: MenuItem[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddItem: (name: string, categoryId: string, variants: Variant[]) => void;
  onEditItem: (item: MenuItem) => void;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onToggleVariant: (itemId: string, variantId: string) => void;
}

interface VariantDraft {
  name: string;
  price: string;
}

export default function ManageScreen({
  categories, items,
  onAddCategory, onRenameCategory, onDeleteCategory,
  onAddItem, onEditItem, onToggleItem, onDeleteItem, onToggleVariant,
}: Props) {
  const [tab, setTab] = useState<'items' | 'categories'>('items');
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const [newName, setNewName] = useState('');
  const [newCatId, setNewCatId] = useState('');
  const [newVariants, setNewVariants] = useState<VariantDraft[]>([{ name: 'Regular', price: '' }]);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCatId, setEditCatId] = useState('');
  const [editVariants, setEditVariants] = useState<VariantDraft[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const inputCls = 'border border-gray-300 rounded-xl px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-gray-900';

  const draftsValid = (drafts: VariantDraft[]) =>
    drafts.every((d) => d.name.trim() && Number(d.price) >= 0 && d.price !== '');

  const toVariants = (drafts: VariantDraft[]): Variant[] =>
    drafts.map((d) => ({
      id: uid(),
      name: sanitizeText(d.name),
      price: Number(d.price),
      available: true,
    }));

  const startEditItem = (item: MenuItem) => {
    setEditingItemId(item.id);
    setEditName(item.name);
    setEditCatId(item.categoryId);
    setEditVariants(item.variants.map((v) => ({ name: v.name, price: String(v.price) })));
  };

  const saveEditItem = () => {
    const item = items.find((i) => i.id === editingItemId);
    if (!item || !editName.trim() || !editCatId || !draftsValid(editVariants)) return;
    onEditItem({
      ...item,
      name: sanitizeText(editName),
      categoryId: editCatId,
      variants: editVariants.map((d, idx) => ({
        ...item.variants[idx],
        id: item.variants[idx]?.id ?? uid(),
        name: sanitizeText(d.name),
        price: Number(d.price),
      })),
    });
    setEditingItemId(null);
  };

  const addItem = () => {
    const catId = newCatId || categories[0]?.id;
    if (!newName.trim() || !catId || !draftsValid(newVariants)) return;
    onAddItem(sanitizeText(newName), catId, toVariants(newVariants));
    setNewName('');
    setNewVariants([{ name: 'Regular', price: '' }]);
  };

  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? '—';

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
                  if (newCatName.trim()) { onAddCategory(sanitizeText(newCatName)); setNewCatName(''); }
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
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Add new item</p>
              <div className="flex gap-2">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Item name"
                  className={inputCls + ' flex-1'}
                  maxLength={40}
                />
                <select value={newCatId} onChange={(e) => setNewCatId(e.target.value)} className={inputCls + ' flex-1'}>
                  <option value="">Choose category…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-500">Sizes / variants (optional)</p>
                {newVariants.map((d, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={d.name}
                      onChange={(e) => setNewVariants((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                      placeholder="e.g. Small, Regular, Large"
                      className={inputCls + ' flex-1'}
                      maxLength={20}
                    />
                    <input
                      value={d.price}
                      onChange={(e) => setNewVariants((p) => p.map((x, i) => (i === idx ? { ...x, price: e.target.value.replace(/[^0-9.]/g, '') } : x)))}
                      placeholder="₹ Price"
                      inputMode="decimal"
                      className={inputCls + ' w-28'}
                    />
                    {newVariants.length > 1 && (
                      <button
                        onClick={() => setNewVariants((p) => p.filter((_, i) => i !== idx))}
                        className="bg-red-50 text-red-600 rounded-xl px-3"
                        aria-label="Remove variant row"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => setNewVariants((p) => [...p, { name: '', price: '' }])}
                  className="text-emerald-700 text-sm font-semibold flex items-center gap-1"
                >
                  <Plus size={16} /> Add another variant
                </button>
              </div>
              <button
                onClick={addItem}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold active:scale-[0.98] transition-transform"
              >
                Add Item
              </button>
            </div>

            {items.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <div className="p-4 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                    className="flex items-center gap-2 min-w-0 text-left flex-1"
                  >
                    <ChevronDown
                      size={18}
                      className={`text-gray-400 transition-transform ${expandedId === item.id ? 'rotate-180' : ''}`}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        {catName(item.categoryId)} · {item.variants.length} variant{item.variants.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onToggleItem(item.id)}
                      className={`rounded-xl px-3 py-2.5 text-xs font-bold uppercase transition-colors ${
                        item.available ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {item.available ? 'In stock' : 'Sold out'}
                    </button>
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

                {expandedId === item.id && (
                  <div className="border-t border-gray-100 p-4 space-y-2 bg-gray-50/60">
                    {item.variants.map((v) => (
                      <div key={v.id} className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate">{v.name}</p>
                          <p className="text-sm text-emerald-700 font-bold">₹{v.price}</p>
                        </div>
                        <button
                          onClick={() => onToggleVariant(item.id, v.id)}
                          className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
                            v.available ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                          }`}
                        >
                          {v.available ? 'Available' : 'Sold out'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      {editingItemId !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4" onClick={() => setEditingItemId(null)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-5 pb-8 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <p className="font-bold text-lg">Edit item</p>
              <button onClick={() => setEditingItemId(null)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Item name" className={inputCls + ' w-full'} maxLength={40} />
              <select value={editCatId} onChange={(e) => setEditCatId(e.target.value)} className={inputCls + ' w-full'}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <p className="text-sm font-semibold text-gray-500">Variants</p>
              {editVariants.map((d, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={d.name}
                    onChange={(e) => setEditVariants((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                    className={inputCls + ' flex-1'}
                    maxLength={20}
                  />
                  <input
                    value={d.price}
                    onChange={(e) => setEditVariants((p) => p.map((x, i) => (i === idx ? { ...x, price: e.target.value.replace(/[^0-9.]/g, '') } : x)))}
                    inputMode="decimal"
                    className={inputCls + ' w-28'}
                  />
                  {editVariants.length > 1 && (
                    <button
                      onClick={() => setEditVariants((p) => p.filter((_, i) => i !== idx))}
                      className="bg-red-50 text-red-600 rounded-xl px-3"
                      aria-label="Remove variant row"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => setEditVariants((p) => [...p, { name: '', price: '' }])}
                className="text-emerald-700 text-sm font-semibold flex items-center gap-1"
              >
                <Plus size={16} /> Add another variant
              </button>
              <button
                onClick={saveEditItem}
                disabled={!editName.trim() || !draftsValid(editVariants)}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold active:scale-[0.98] transition-transform"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
