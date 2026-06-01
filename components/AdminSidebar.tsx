'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Package, Users, Truck, Receipt, LogOut, Gem, ClipboardList, Menu, X, ShoppingBag } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Inventory', href: '/admin/inventory', icon: Package },
  { name: 'Customers', href: '/admin/customers', icon: Users },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { name: 'Suppliers', href: '/admin/suppliers', icon: Truck },
  { name: 'Billing', href: '/admin/billing', icon: Receipt },
  { name: 'Audits & Logs', href: '/admin/audits', icon: ClipboardList },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <aside className={`${isOpen ? 'w-64' : 'w-20'} min-h-screen glass-gold border-r border-gold/10 flex flex-col shrink-0 transition-all duration-300`}>
      <div className={`${isOpen ? 'p-6' : 'p-4'} border-b border-gold/10`}>
        <div className={`flex items-center ${isOpen ? 'justify-between' : 'justify-center'}`}>
          {isOpen && (
            <Link href="/" className="flex items-center space-x-2 min-w-0">
              <Gem className="h-6 w-6 text-gold shrink-0" />
              <span className="font-serif text-sm font-bold tracking-[0.15em] uppercase text-gold-gradient truncate">ABDULLAH Jewelers</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            className="h-9 w-9 rounded-lg border border-gold/20 text-gold hover:bg-gold/10 flex items-center justify-center transition-colors"
            aria-label={isOpen ? 'Close admin sidebar' : 'Open admin sidebar'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
        {isOpen && <p className="text-[10px] text-gray-600 tracking-widest uppercase mt-1">Admin Control Panel</p>}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href}
              title={!isOpen ? item.name : undefined}
              className={`flex items-center ${isOpen ? 'space-x-3 px-4' : 'justify-center px-3'} py-3 rounded-lg text-sm tracking-wider transition-all duration-200 ${
                isActive
                  ? 'bg-gold/10 text-gold border border-gold/20 font-bold'
                  : 'text-gray-400 hover:text-gold hover:bg-white/5'
              }`}>
              <Icon className="h-4 w-4 shrink-0" />
              {isOpen && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gold/10">
        <button onClick={handleLogout}
          title={!isOpen ? 'Logout' : undefined}
          className={`flex items-center ${isOpen ? 'space-x-3 px-4' : 'justify-center px-3'} py-3 rounded-lg text-sm tracking-wider text-red-400 hover:bg-red-500/10 w-full transition-colors`}>
          <LogOut className="h-4 w-4" />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
