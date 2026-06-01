'use client';

import React, { useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { Package, Users, Truck, Receipt, Sparkles, TrendingUp, Edit3 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, customers: 0, suppliers: 0, invoices: 0 });
  const [rates, setRates] = useState({ gold: 0, silver: 0, platinum: 0 });
  const [editRates, setEditRates] = useState(false);
  const [rateForm, setRateForm] = useState({ gold: '', silver: '', platinum: '' });
  const [loading, setLoading] = useState(true);
  const [rateMessage, setRateMessage] = useState('');

  const fetchDashboardData = async () => {
    try {
      const [prodRes, custRes, suppRes, invRes, rateRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/admin/customers'),
        fetch('/api/admin/suppliers'),
        fetch('/api/admin/invoices'),
        fetch('/api/admin/rates'),
      ]);

      const [prods, custs, supps, invs, rts] = await Promise.all([
        prodRes.json(),
        custRes.json(),
        suppRes.json(),
        invRes.json(),
        rateRes.json(),
      ]);

      setStats({
        products: prods.count || 0,
        customers: custs.count || 0,
        suppliers: supps.count || 0,
        invoices: invs.count || 0,
      });

      if (rts.rates) {
        setRates(rts.rates);
        setRateForm({
          gold: rts.rates.gold.toString(),
          silver: rts.rates.silver.toString(),
          platinum: rts.rates.platinum.toString(),
        });
      }
    } catch (e) {
      console.error('Failed to load dashboard metrics', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateRates = async (e: React.FormEvent) => {
    e.preventDefault();
    setRateMessage('');
    try {
      const res = await fetch('/api/admin/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gold: parseFloat(rateForm.gold),
          silver: parseFloat(rateForm.silver),
          platinum: parseFloat(rateForm.platinum),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRates(data.rates);
        setEditRates(false);
        setRateMessage('Rates updated successfully!');
        setTimeout(() => setRateMessage(''), 3000);
      } else {
        setRateMessage(data.error || 'Failed to update rates');
      }
    } catch (e) {
      setRateMessage('Failed to update rates');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#050507]">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-7xl">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide">
              Dashboard Overview
            </h1>
            <p className="text-gray-500 text-sm mt-1">Management insights and current spot pricing</p>
          </div>
          <div className="flex items-center space-x-2 bg-gold/10 border border-gold/20 px-4 py-2 rounded-lg">
            <Sparkles className="h-4 w-4 text-gold animate-pulse" />
            <span className="text-xs text-gold font-bold uppercase tracking-wider">Live System Mode</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block h-8 w-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            <p className="text-gray-500 mt-4 text-sm tracking-wider">Loading dashboard data...</p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Total Products', count: stats.products, icon: Package, desc: 'Items in catalog' },
                { title: 'Registered Customers', count: stats.customers, icon: Users, desc: 'Customer directory' },
                { title: 'Active Suppliers', count: stats.suppliers, icon: Truck, desc: 'Linked trade vendors' },
                { title: 'Invoices Issued', count: stats.invoices, icon: Receipt, desc: 'Total bills generated' },
              ].map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="glass-gold rounded-xl p-6 relative overflow-hidden group hover:border-gold/40 transition-colors duration-300"
                  >
                    <div className="absolute top-4 right-4 text-gold/20 group-hover:text-gold/40 transition-colors">
                      <Icon className="h-10 w-10" />
                    </div>
                    <p className="text-xs text-gray-500 tracking-wider uppercase">{card.title}</p>
                    <p className="text-4xl font-serif font-bold text-white mt-3 font-mono">{card.count}</p>
                    <p className="text-[11px] text-gold/80 mt-2 tracking-wide">{card.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Rates Card */}
            <div className="glass-gold rounded-xl p-6 md:p-8 max-w-2xl">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2 text-gold">
                  <TrendingUp className="h-5 w-5" />
                  <h2 className="text-lg font-serif font-bold tracking-wide text-white">
                    Metal Spot Rates (Per Gram)
                  </h2>
                </div>
                {!editRates && (
                  <button
                    onClick={() => setEditRates(true)}
                    className="flex items-center space-x-1.5 text-xs text-gold border border-gold/30 hover:bg-gold/10 px-3 py-1.5 rounded transition-all"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Update Rates</span>
                  </button>
                )}
              </div>

              {rateMessage && (
                <p className="text-sm text-gold/90 mb-4 animate-fade-in">{rateMessage}</p>
              )}

              {editRates ? (
                <form onSubmit={handleUpdateRates} className="space-y-4 max-w-md">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Gold</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={rateForm.gold}
                        onChange={(e) => setRateForm({ ...rateForm, gold: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Silver</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={rateForm.silver}
                        onChange={(e) => setRateForm({ ...rateForm, silver: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Platinum</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={rateForm.platinum}
                        onChange={(e) => setRateForm({ ...rateForm, platinum: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-gold/50 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-4">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold uppercase tracking-widest gold-gradient text-black rounded hover:opacity-90 transition-opacity"
                    >
                      Save Rates
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditRates(false)}
                      className="px-4 py-2 text-xs text-gray-400 border border-white/10 rounded hover:bg-white/5 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-3 gap-6">
                  {[
                    { label: 'Gold (24K)', rate: rates.gold, color: 'text-amber-400' },
                    { label: 'Silver (999)', rate: rates.silver, color: 'text-slate-300' },
                    { label: 'Platinum (950)', rate: rates.platinum, color: 'text-cyan-400' },
                  ].map((item) => (
                    <div key={item.label} className="bg-black/30 border border-white/5 rounded-lg p-4">
                      <p className="text-xs text-gray-500 tracking-wider uppercase">{item.label}</p>
                      <p className={`text-2xl font-bold mt-2 font-mono ${item.color}`}>
                        RS {item.rate.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-gray-600 mt-1">per gram</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
