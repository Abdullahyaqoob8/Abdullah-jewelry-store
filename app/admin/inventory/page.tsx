'use client';

import React, { useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { useToast } from '@/context/ToastContext';
import { Search, PlusCircle } from 'lucide-react';

interface IProduct {
  Iid: number;
  weight: number;
  type: string;
  category: string;
  stock: number;
  image: string;
  price: number;
  makingCharges: number;
}

export default function AdminInventory() {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const { showToast } = useToast();

  // Add Item form state
  const [form, setForm] = useState({
    Iid: '',
    weight: '',
    type: 'gold',
    category: '',
    stock: '',
    image: '',
    price: '',
    makingCharges: '',
  });

  const fetchProducts = async (id = '') => {
    try {
      const url = id ? `/api/admin/products?id=${id}` : '/api/admin/products';
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        if (id) {
          setProducts(data.product ? [data.product] : []);
        } else {
          setProducts(data.products || []);
        }
      }
    } catch (e) {
      console.error('Error fetching inventory products', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchProducts();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    fetchProducts(searchId.trim());
  };

  const handleClearSearch = () => {
    setSearchId('');
    setLoading(true);
    fetchProducts();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusMsg({ text: 'Please choose a valid image file.', type: 'error' });
      showToast('Please choose a valid image file.', 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setStatusMsg({ text: 'Image must be smaller than 2MB.', type: 'error' });
      showToast('Image must be smaller than 2MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, image: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg({ text: '', type: '' });
    try {
      const payload = {
        Iid: parseInt(form.Iid),
        weight: parseFloat(form.weight),
        type: form.type,
        category: form.category,
        stock: parseInt(form.stock),
        image: form.image || 'default.jpg',
        price: parseFloat(form.price),
        makingCharges: parseFloat(form.makingCharges),
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg({ text: 'Product inserted successfully!', type: 'success' });
        showToast('Product inserted successfully.', 'success');
        setForm({ Iid: '', weight: '', type: 'gold', category: '', stock: '', image: '', price: '', makingCharges: '' });
        fetchProducts(); // Refresh list
      } else {
        setStatusMsg({ text: data.error || 'Failed to add product', type: 'error' });
        showToast(data.error || 'Failed to add product.', 'error');
      }
    } catch {
      setStatusMsg({ text: 'Error submitting form', type: 'error' });
      showToast('Error submitting form.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050507]">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide">
            Inventory Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage catalog jewelry pieces, weights, and charges</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Item Form */}
          <div className="glass-gold rounded-xl p-6 h-fit">
            <h2 className="text-lg font-serif font-bold text-white tracking-wide mb-6 flex items-center space-x-2">
              <PlusCircle className="h-5 w-5 text-gold" />
              <span>Add New Item</span>
            </h2>

            {statusMsg.text && (
              <div className={`p-3 rounded text-xs mb-4 text-center ${statusMsg.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Item ID (Unique Number)</label>
                <input type="number" required value={form.Iid} onChange={(e) => setForm({ ...form, Iid: e.target.value })} placeholder="e.g. 101"
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Category / Name</label>
                  <input type="text" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Gold Necklace"
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Metal Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none">
                    <option value="gold">Gold</option>
                    <option value="silver">Silver</option>
                    <option value="platinum">Platinum</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Weight (grams)</label>
                  <input type="number" step="0.001" required value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 8.45"
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Stock Count</label>
                  <input type="number" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="e.g. 5"
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Base Price (RS)</label>
                  <input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="e.g. 45000"
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Making Charges (RS)</label>
                  <input type="number" step="0.01" required value={form.makingCharges} onChange={(e) => setForm({ ...form, makingCharges: e.target.value })} placeholder="e.g. 2500"
                    className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-xs text-gray-300 file:mr-3 file:border-0 file:rounded file:bg-gold/10 file:px-3 file:py-1.5 file:text-xs file:font-bold file:uppercase file:tracking-wider file:text-gold hover:file:bg-gold/20 focus:border-gold/50 focus:outline-none"
                />
                {form.image && (
                  <div className="mt-3 h-32 overflow-hidden rounded border border-gold/20 bg-black/40">
                    <div
                      className="h-full w-full bg-cover bg-center"
                      style={{ backgroundImage: `url("${form.image}")` }}
                    />
                  </div>
                )}
              </div>
              <button type="submit"
                className="w-full mt-2 gold-gradient text-black font-bold text-xs tracking-widest uppercase py-3.5 rounded hover:opacity-90 transition-opacity">
                Insert Product
              </button>
            </form>
          </div>

          {/* List and Search Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="glass-gold rounded-xl p-4 flex items-center space-x-3">
              <Search className="h-5 w-5 text-gray-500 shrink-0" />
              <input
                type="number"
                placeholder="Search catalog by Item ID..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="flex-1 bg-transparent border-0 text-sm text-white placeholder:text-gray-600 focus:outline-none"
              />
              <button type="submit" className="text-xs text-gold border border-gold/30 hover:bg-gold/10 px-4 py-2 rounded transition-all">
                Search
              </button>
              {searchId && (
                <button type="button" onClick={handleClearSearch} className="text-xs text-gray-500 hover:text-white px-2 py-2">
                  Clear
                </button>
              )}
            </form>

            {/* Inventory table */}
            <div className="glass-gold rounded-xl overflow-hidden">
              <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-base font-serif font-bold text-white tracking-wide">Catalog Collection</h3>
                <span className="text-xs text-gray-500 font-mono">{products.length} Items Listed</span>
              </div>
              {loading ? (
                <div className="text-center py-16">
                  <div className="inline-block h-6 w-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-gray-500 text-[10px] uppercase tracking-wider bg-white/2">
                        <th className="py-4 px-5">ID</th>
                        <th className="py-4 px-5">Image</th>
                        <th className="py-4 px-5">Category</th>
                        <th className="py-4 px-5">Type</th>
                        <th className="py-4 px-5 text-right">Weight</th>
                        <th className="py-4 px-5 text-right">Stock</th>
                        <th className="py-4 px-5 text-right">Price</th>
                        <th className="py-4 px-5 text-right">Making Chg</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                      {products.map((p) => (
                        <tr key={p.Iid} className="hover:bg-white/2 transition-colors">
                          <td className="py-4 px-5 font-mono text-gold font-bold">{p.Iid}</td>
                          <td className="py-4 px-5">
                            <div className="h-12 w-12 overflow-hidden rounded border border-gold/15 bg-black/40">
                              {p.image && p.image !== 'default.jpg' ? (
                                <div
                                  className="h-full w-full bg-cover bg-center"
                                  style={{ backgroundImage: `url("${p.image}")` }}
                                />
                              ) : (
                                <div className="h-full w-full bg-gradient-to-br from-gold/10 to-[#121218]" />
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-5 text-white font-semibold">{p.category}</td>
                          <td className="py-4 px-5">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-bold ${
                              p.type === 'gold' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' :
                              p.type === 'silver' ? 'bg-slate-500/10 text-slate-300 border-slate-500/20' :
                              'bg-cyan-500/10 text-cyan-300 border-cyan-500/20'
                            }`}>
                              {p.type}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right font-mono">{p.weight}g</td>
                          <td className="py-4 px-5 text-right font-mono">
                            <span className={p.stock < 2 ? 'text-red-400 font-bold' : 'text-gray-400'}>
                              {p.stock}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right font-mono text-white">RS {p.price.toLocaleString()}</td>
                          <td className="py-4 px-5 text-right font-mono text-gold">RS {p.makingCharges.toLocaleString()}</td>
                        </tr>
                      ))}
                      {products.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-gray-500">
                            No inventory items found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
