'use client';

import React, { useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { Truck, Search, PlusCircle } from 'lucide-react';

interface ISupplier {
  Sid: number;
  name: string;
  address: string;
  phone: string;
  date?: string;
}

export default function AdminSuppliers() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });

  // Add Supplier form state
  const [form, setForm] = useState({
    Sid: '',
    name: '',
    address: '',
    phone: '',
    date: '',
  });

  const fetchSuppliers = async (id = '') => {
    try {
      const url = id ? `/api/admin/suppliers?id=${id}` : '/api/admin/suppliers';
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        if (id) {
          setSuppliers(data.supplier ? [data.supplier] : []);
        } else {
          setSuppliers(data.suppliers || []);
        }
      }
    } catch (e) {
      console.error('Error fetching suppliers', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    fetchSuppliers(searchId.trim());
  };

  const handleClearSearch = () => {
    setSearchId('');
    setLoading(true);
    fetchSuppliers();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg({ text: '', type: '' });
    try {
      const payload = {
        Sid: parseInt(form.Sid),
        name: form.name,
        address: form.address,
        phone: form.phone,
        date: form.date ? new Date(form.date) : new Date(),
      };

      const res = await fetch('/api/admin/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg({ text: 'Supplier added successfully!', type: 'success' });
        setForm({ Sid: '', name: '', address: '', phone: '', date: '' });
        fetchSuppliers(); // Refresh list
      } else {
        setStatusMsg({ text: data.error || 'Failed to add supplier', type: 'error' });
      }
    } catch (err) {
      setStatusMsg({ text: 'Error submitting form', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050507]">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide">
            Supplier Registry
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage vendor contacts and trade account agreements</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Supplier Form */}
          <div className="glass-gold rounded-xl p-6 h-fit">
            <h2 className="text-lg font-serif font-bold text-white tracking-wide mb-6 flex items-center space-x-2">
              <PlusCircle className="h-5 w-5 text-gold" />
              <span>Add Supplier</span>
            </h2>

            {statusMsg.text && (
              <div className={`p-3 rounded text-xs mb-4 text-center ${statusMsg.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Supplier ID (Number)</label>
                <input type="number" required value={form.Sid} onChange={(e) => setForm({ ...form, Sid: e.target.value })} placeholder="e.g. 201"
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Company / Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Supplier Name"
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Phone Number</label>
                <input type="text" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g. +92 9999888877"
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Agreement Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none" />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Address</label>
                <textarea required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Supplier Address" rows={3}
                  className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none resize-none" />
              </div>
              <button type="submit"
                className="w-full mt-2 gold-gradient text-black font-bold text-xs tracking-widest uppercase py-3.5 rounded hover:opacity-90 transition-opacity">
                Add Supplier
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
                placeholder="Search supplier by ID..."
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

            {/* Suppliers table */}
            <div className="glass-gold rounded-xl overflow-hidden">
              <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-base font-serif font-bold text-white tracking-wide">Supplier Partners</h3>
                <span className="text-xs text-gray-500 font-mono">{suppliers.length} Linked Vendors</span>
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
                        <th className="py-4 px-5">Supplier ID</th>
                        <th className="py-4 px-5">Company Name</th>
                        <th className="py-4 px-5">Phone</th>
                        <th className="py-4 px-5">Address</th>
                        <th className="py-4 px-5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                      {suppliers.map((s) => (
                        <tr key={s.Sid} className="hover:bg-white/2 transition-colors">
                          <td className="py-4 px-5 font-mono text-gold font-bold">{s.Sid}</td>
                          <td className="py-4 px-5 text-white font-semibold">{s.name}</td>
                          <td className="py-4 px-5 font-mono text-xs">{s.phone}</td>
                          <td className="py-4 px-5 text-xs max-w-[200px] truncate">{s.address}</td>
                          <td className="py-4 px-5 text-xs text-gray-500">
                            {s.date ? new Date(s.date).toLocaleDateString() : 'N/A'}
                          </td>
                        </tr>
                      ))}
                      {suppliers.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-gray-500">
                            No suppliers found.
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
