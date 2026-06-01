'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { CreditCard, Gem, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const confettiDots = Array.from({ length: 30 }, (_, i) => ({
  width: 4 + ((i * 7) % 8),
  height: 4 + ((i * 11) % 8),
  top: (i * 37) % 100,
  left: (i * 53) % 100,
  animationDelay: (i % 6) * 0.5,
  animationDuration: 2 + (i % 5) * 0.6,
}));

export default function CheckoutPage() {
  const [cartOpen, setCartOpen] = useState(false);
  const { cartItems, cartTotal, clearCart } = useCart();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [billing, setBilling] = useState({ fname: '', email: '', address: '', city: '', state: '', zip: '' });
  const [payment, setPayment] = useState({ cardname: '', cardnumber: '', expmonth: '', expyear: '', cvv: '' });
  const { showToast } = useToast();

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ billing, payment, items: cartItems }),
      });
      const data = await res.json();

      if (!res.ok) {
        setCheckoutError(data.error || 'Failed to place order. Please try again.');
        showToast(data.error || 'Failed to place order. Please try again.', 'error');
        return;
      }

      setOrderNumber(data.order?.orderNumber || '');
      clearCart();
      setOrderPlaced(true);
      showToast('Order placed successfully.', 'success');
    } catch {
      setCheckoutError('Failed to place order. Please try again.');
      showToast('Failed to place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const hasProductImage = (image?: string) => Boolean(image && image !== 'default.jpg');

  if (orderPlaced) {
    return (
      <main className="min-h-screen flex flex-col">
        <Navbar onCartClick={() => setCartOpen(true)} />
        <div className="flex-1 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#050507] via-[#0a0a12] to-[#0d0b15]" />
          {/* Gold confetti dots */}
          {confettiDots.map((dot, i) => (
            <div key={i} className="absolute rounded-full bg-gold/30 animate-pulse"
              style={{ width: `${dot.width}px`, height: `${dot.height}px`, top: `${dot.top}%`, left: `${dot.left}%`, animationDelay: `${dot.animationDelay}s`, animationDuration: `${dot.animationDuration}s` }} />
          ))}
          <div className="relative z-10 text-center px-6 animate-fade-in">
            <div className="flex justify-center mb-6">
              <div className="p-5 rounded-full border-2 border-green-500/30 bg-green-500/10">
                <CheckCircle className="h-16 w-16 text-green-400" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-gold-gradient tracking-wide mb-4">
              THANK YOU!
            </h1>
            <h2 className="text-xl md:text-2xl font-serif text-white/90 mb-3">Thanks For Shopping With Us!</h2>
            <p className="text-gray-400 text-sm max-w-md mx-auto mb-8">
              Your order has been placed successfully. Check your email for product details and tracking information.
            </p>
            {orderNumber && (
              <p className="text-gold font-mono text-sm tracking-wider mb-8">
                Order ID: {orderNumber}
              </p>
            )}
            <Link href="/" className="inline-flex items-center space-x-2 px-8 py-3.5 gold-gradient text-black font-bold text-sm tracking-widest uppercase rounded hover:opacity-90 transition-opacity">
              <ArrowLeft className="h-4 w-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-[#050507]">
      <Navbar onCartClick={() => setCartOpen(true)} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      <div className="flex-1 py-12 px-4 md:px-12 lg:px-20 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <Link href="/" className="text-gold/60 text-xs tracking-widest uppercase hover:text-gold transition-colors flex items-center space-x-1">
            <ArrowLeft className="h-3 w-3" /><span>Back to store</span>
          </Link>
          <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide mt-4">Checkout</h1>
        </div>

        {cartItems.length === 0 ? (
          <div className="glass-gold rounded-2xl p-16 text-center">
            <Gem className="h-12 w-12 text-gold/40 mx-auto mb-4" />
            <h3 className="text-xl font-serif text-gold mb-2">Your Cart is Empty</h3>
            <p className="text-gray-500 text-sm mb-6">Add items to your cart before proceeding to checkout.</p>
            <Link href="/#gallery" className="text-gold border-b border-gold/30 hover:border-gold text-sm tracking-wider uppercase pb-1 transition-colors">Browse Collection</Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left column - Forms */}
              <div className="lg:col-span-2 space-y-8">
                {/* Billing Address */}
                <div className="glass-gold rounded-2xl p-6 md:p-8">
                  <h3 className="text-lg font-serif font-bold text-white tracking-wide mb-6">Billing Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Full Name</label>
                      <input type="text" required value={billing.fname} onChange={(e) => setBilling({ ...billing, fname: e.target.value })} placeholder="Enter full name"
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Email</label>
                      <input type="email" required value={billing.email} onChange={(e) => setBilling({ ...billing, email: e.target.value })} placeholder="your@email.com"
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Address</label>
                      <input type="text" required value={billing.address} onChange={(e) => setBilling({ ...billing, address: e.target.value })} placeholder="Street address"
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">City</label>
                      <input type="text" required value={billing.city} onChange={(e) => setBilling({ ...billing, city: e.target.value })} placeholder="City"
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">State</label>
                        <input type="text" required value={billing.state} onChange={(e) => setBilling({ ...billing, state: e.target.value })} placeholder="State"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">ZIP</label>
                        <input type="text" required value={billing.zip} onChange={(e) => setBilling({ ...billing, zip: e.target.value })} placeholder="ZIP"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment */}
                <div className="glass-gold rounded-2xl p-6 md:p-8">
                  <h3 className="text-lg font-serif font-bold text-white tracking-wide mb-2">Payment</h3>
                  <div className="flex items-center space-x-3 mb-6">
                    <span className="text-xs text-gray-500 tracking-wider">Accepted:</span>
                    <div className="flex space-x-2">
                      {['💳 Visa', '💳 MasterCard', '💳 Amex'].map((c) => (
                        <span key={c} className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded text-gray-400">{c}</span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Name on Card</label>
                      <input type="text" required value={payment.cardname} onChange={(e) => setPayment({ ...payment, cardname: e.target.value })} placeholder="Cardholder name"
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Card Number</label>
                      <div className="relative">
                        <input type="text" required value={payment.cardnumber} onChange={(e) => setPayment({ ...payment, cardnumber: e.target.value })} placeholder="1111-2222-3333-4444"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 pr-10 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                        <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Exp Month</label>
                        <input type="text" required value={payment.expmonth} onChange={(e) => setPayment({ ...payment, expmonth: e.target.value })} placeholder="MM"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">Exp Year</label>
                        <input type="text" required value={payment.expyear} onChange={(e) => setPayment({ ...payment, expyear: e.target.value })} placeholder="YYYY"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 tracking-wider uppercase mb-1.5 block">CVV</label>
                        <input type="text" required value={payment.cvv} onChange={(e) => setPayment({ ...payment, cvv: e.target.value })} placeholder="***"
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right column - Order Summary */}
              <div>
                <div className="glass-gold rounded-2xl p-6 md:p-8 sticky top-24">
                  <h3 className="text-lg font-serif font-bold text-white tracking-wide mb-6 flex items-center space-x-2">
                    <Gem className="h-5 w-5 text-gold" /><span>Order Summary</span>
                  </h3>
                  <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                    {cartItems.map((item) => (
                      <div key={item.product.Iid} className="flex justify-between items-start gap-3 py-3 border-b border-white/5 last:border-0">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-gold/15 bg-black/40">
                          {hasProductImage(item.product.image) ? (
                            <div
                              className="h-full w-full bg-cover bg-center"
                              style={{ backgroundImage: `url("${item.product.image}")` }}
                            />
                          ) : (
                            <div className="h-full w-full bg-gradient-to-br from-gold/10 to-[#121218]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white font-semibold truncate">{item.product.category}</p>
                          <p className="text-xs text-gray-500 mt-0.5 capitalize">{item.product.type} • Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm text-gold font-mono ml-3 shrink-0">RS{(item.product.price * item.quantity).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gold/15 mt-4 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 tracking-wider text-sm">Total</span>
                      <span className="text-2xl font-serif font-bold text-gold font-mono">RS{cartTotal.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] text-gray-600 mt-1">Inclusive of all taxes & duties</p>
                  </div>
                  {checkoutError && (
                    <div className="mt-4 rounded border border-red-500/20 bg-red-500/10 p-3 text-center text-xs text-red-400">
                      {checkoutError}
                    </div>
                  )}
                  <button type="submit"
                    disabled={submitting}
                    className="w-full gold-gradient text-black font-bold text-sm tracking-widest uppercase py-3.5 rounded-lg hover:opacity-90 transition-opacity mt-6 disabled:opacity-60 disabled:cursor-not-allowed">
                    {submitting ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
