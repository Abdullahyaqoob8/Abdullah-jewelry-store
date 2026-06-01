'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, User, LogOut, Shield, Menu, X, Gem } from 'lucide-react';

interface IUserSession {
  username: string;
  email: string;
  role: 'user' | 'admin';
}

export default function Navbar({ onCartClick }: { onCartClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount } = useCart();
  const [user, setUser] = useState<IUserSession | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch session on mount
  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (e) {
        console.error('Failed fetching auth session', e);
      }
    }
    fetchSession();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.push('/');
      router.refresh();
    } catch (e) {
      console.error('Logout error', e);
    }
  };

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Gallery', href: '/#gallery' },
    { name: 'About Us', href: '/#about' },
    { name: 'Contact', href: '/#contact' },
  ];

  return (
    <nav className="sticky top-0 z-40 glass border-b border-[rgba(212,175,55,0.15)] py-4 px-6 md:px-12 flex justify-between items-center transition-all duration-300">
      {/* Logo */}
      <Link href="/" className="flex items-center space-x-2 text-gold hover:text-gold-hover transition-colors">
        <Gem className="h-7 w-7 animate-pulse" />
        <span className="font-serif tracking-[0.2em] text-lg md:text-xl font-bold uppercase text-gold-gradient">
          ABDULLAH JEWELERS
        </span>
      </Link>

      {/* Desktop Navigation Links */}
      <div className="hidden md:flex space-x-8 items-center">
        {navLinks.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            className={`text-sm tracking-widest uppercase transition-colors hover:text-gold duration-200 ${
              pathname === link.href ? 'text-gold font-bold' : 'text-[#c8c8cc]'
            }`}
          >
            {link.name}
          </Link>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="hidden md:flex space-x-6 items-center">
        {user?.role === 'admin' && (
          <Link
            href="/admin"
            className="flex items-center space-x-1 text-xs tracking-widest uppercase text-gold border border-gold/40 hover:bg-gold/10 px-3 py-1.5 rounded transition-all"
            title="Admin Panel"
          >
            <Shield className="h-4 w-4" />
            <span>Admin</span>
          </Link>
        )}

        {/* Cart Trigger */}
        <button
          onClick={onCartClick}
          className="relative text-gold hover:text-gold-hover transition-colors p-2 hover:scale-105"
        >
          <ShoppingBag className="h-6 w-6" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex justify-center items-center animate-bounce">
              {cartCount}
            </span>
          )}
        </button>

        {user ? (
          <div className="flex items-center space-x-4">
            <span className="text-xs text-gold/80 tracking-wider">
              {user.username.toUpperCase()}
            </span>
            <button
              onClick={handleLogout}
              className="text-[#c8c8cc] hover:text-red-400 transition-colors p-1.5"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center space-x-1.5 text-sm tracking-wider uppercase text-gold hover:text-gold-hover border-b border-gold/30 hover:border-gold transition-all duration-200"
          >
            <User className="h-4 w-4" />
            <span>Sign In</span>
          </Link>
        )}
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center space-x-4">
        {/* Cart for mobile navbar */}
        <button
          onClick={onCartClick}
          className="relative text-gold p-2"
        >
          <ShoppingBag className="h-6 w-6" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex justify-center items-center">
              {cartCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-gold p-2"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="absolute top-[73px] left-0 w-full glass-gold flex flex-col p-6 space-y-4 md:hidden z-50 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm tracking-widest uppercase py-2 border-b border-white/5 text-[#c8c8cc] hover:text-gold"
            >
              {link.name}
            </Link>
          ))}

          {user?.role === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2 text-sm tracking-widest uppercase text-gold py-2 border-b border-white/5"
            >
              <Shield className="h-4 w-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}

          {user ? (
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gold tracking-widest uppercase">
                Welcome, {user.username}
              </span>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center space-x-1 text-sm text-red-400 uppercase tracking-widest"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2 text-sm tracking-widest uppercase text-gold py-2"
            >
              <User className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
