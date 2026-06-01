'use client';

import React, { useCallback, useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { ShoppingBag, Search } from 'lucide-react';

interface IOrderItem {
  Iid: number;
  category: string;
  type: string;
  weight: number;
  image: string;
  price: number;
  makingCharges: number;
  quantity: number;
  lineTotal: number;
}

interface IOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZip: string;
  paymentName: string;
  paymentLast4: string;
  items: IOrderItem[];
  totalAmount: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  createdAt: string;
}

const tabs = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Paid', value: 'paid' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

const statusClasses = {
  pending: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  paid: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  shipped: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
  completed: 'bg-gold/10 text-gold border-gold/20',
  cancelled: 'bg-red-500/10 text-red-300 border-red-500/20',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  const fetchOrders = useCallback(async (status = activeTab) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders?status=${status}`);
      const data = await res.json();
      if (res.ok) setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchOrders(activeTab);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [activeTab, fetchOrders]);

  const visibleOrders = orders.filter((order) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;

    return (
      order.orderNumber.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query) ||
      order.customerEmail.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen flex bg-[#050507]">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide">
            Customer Orders
          </h1>
          <p className="text-gray-500 text-sm mt-1">Review storefront checkout orders by status</p>
        </div>

        <div className="glass-gold rounded-xl p-4 mb-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`px-4 py-2 rounded border text-xs uppercase tracking-wider transition-colors ${
                    activeTab === tab.value
                      ? 'border-gold bg-gold/10 text-gold font-bold'
                      : 'border-white/10 text-gray-400 hover:border-gold/30 hover:text-gold'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-3 rounded border border-white/10 bg-black/30 px-3 py-2 xl:w-80">
              <Search className="h-4 w-4 text-gray-500 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order, customer, email..."
                className="w-full bg-transparent text-sm text-white placeholder:text-gray-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="glass-gold rounded-xl overflow-hidden">
          <div className="p-5 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-white tracking-wide flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5 text-gold" />
              <span>Orders</span>
            </h3>
            <span className="text-xs text-gray-500 font-mono">{visibleOrders.length} Orders</span>
          </div>

          {loading ? (
            <div className="text-center py-16">
              <div className="inline-block h-6 w-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {visibleOrders.map((order) => (
                <div key={order.orderNumber} className="p-5 hover:bg-white/2 transition-colors">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="font-mono text-sm font-bold text-gold">{order.orderNumber}</p>
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusClasses[order.status]}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-2 text-white font-semibold">{order.customerName}</p>
                      <p className="text-xs text-gray-500">{order.customerEmail}</p>
                      <p className="text-xs text-gray-400 mt-1 max-w-2xl">
                        {order.customerAddress}, {order.customerCity}, {order.customerState} {order.customerZip}
                      </p>
                    </div>
                    <div className="text-left lg:text-right">
                      <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                      <p className="mt-2 text-xl font-serif font-bold text-gold font-mono">RS {order.totalAmount.toLocaleString()}</p>
                      <p className="text-[10px] text-gray-500">Card ending {order.paymentLast4}</p>
                    </div>
                  </div>

                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/5 text-gray-500 uppercase tracking-wider">
                          <th className="pb-2">Item</th>
                          <th className="pb-2">Type</th>
                          <th className="pb-2 text-right">Qty</th>
                          <th className="pb-2 text-right">Weight</th>
                          <th className="pb-2 text-right">Line Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-gray-300">
                        {order.items.map((item) => (
                          <tr key={`${order.orderNumber}-${item.Iid}`}>
                            <td className="py-3">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 overflow-hidden rounded border border-gold/15 bg-black/40">
                                  {item.image && item.image !== 'default.jpg' ? (
                                    <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${item.image}")` }} />
                                  ) : (
                                    <div className="h-full w-full bg-gradient-to-br from-gold/10 to-[#121218]" />
                                  )}
                                </div>
                                <span className="font-semibold text-white">{item.category}</span>
                              </div>
                            </td>
                            <td className="py-3 capitalize">{item.type}</td>
                            <td className="py-3 text-right font-mono">{item.quantity}</td>
                            <td className="py-3 text-right font-mono">{item.weight}g</td>
                            <td className="py-3 text-right font-mono text-gold">RS {item.lineTotal.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}

              {visibleOrders.length === 0 && (
                <div className="py-16 text-center text-sm text-gray-500">
                  No orders found.
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
