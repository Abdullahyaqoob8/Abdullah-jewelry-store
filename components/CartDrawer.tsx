'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, clearCart, cartTotal, cartCount } = useCart();

  if (!isOpen) return null;

  const handleCheckout = () => {
    onClose();
    router.push('/checkout');
  };

  const hasProductImage = (image?: string) => Boolean(image && image !== 'default.jpg');

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md animate-fade-in">
          <div className="h-full flex flex-col glass-gold shadow-2xl">
            {/* Header */}
            <div className="px-6 py-5 border-b border-gold/15 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-gold">
                <ShoppingBag className="h-5 w-5" />
                <h2 className="text-lg font-serif font-bold uppercase tracking-wider">
                  Your Cart ({cartCount})
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gold transition-colors p-1"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto py-6 px-4 md:px-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center space-y-4">
                  <div className="border border-gold/20 p-4 rounded-full bg-gold/5">
                    <ShoppingBag className="h-12 w-12 text-gold/45" />
                  </div>
                  <h3 className="text-xl font-serif text-gold tracking-wide">Your Cart is Empty</h3>
                  <p className="text-sm text-gray-400 max-w-xs">
                    Explore our exquisite, custom handcrafted fine jewelry collections to add items to your cart.
                  </p>
                  <button
                    onClick={onClose}
                    className="text-xs font-bold tracking-widest uppercase text-gold border-b border-gold/30 hover:border-gold pb-1 transition-all"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.Iid}
                      className="flex items-center space-x-4 py-4 border-b border-white/5 last:border-b-0 animate-fade-in"
                    >
                      <div className="relative h-20 w-20 flex-shrink-0 border border-gold/15 bg-black rounded overflow-hidden">
                        {hasProductImage(item.product.image) ? (
                          <div
                            className="h-full w-full bg-cover bg-center"
                            style={{ backgroundImage: `url("${item.product.image}")` }}
                          />
                        ) : (
                          <div className="h-full w-full flex justify-center items-center text-xs text-gold/60 font-serif bg-gradient-to-tr from-gold/10 to-[#121218]">
                            <span className="p-1 text-center leading-tight">
                              {item.product.category}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Product details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-serif font-bold text-white truncate">
                          {item.product.category}
                        </h4>
                        <p className="text-xs text-gold/80 mt-0.5 tracking-wider capitalize">
                          {item.product.type} • {item.product.weight}g
                        </p>
                        <div className="text-xs text-gray-400 mt-0.5">
                          MC: Rs. {item.product.makingCharges}
                        </div>
                        <p className="text-sm font-bold text-white mt-1.5 font-mono">
                          Rs. {item.product.price.toLocaleString()}/-
                        </p>
                      </div>

                      {/* Quantity Controller & Delete */}
                      <div className="flex flex-col items-end space-y-3">
                        <button
                          onClick={() => removeFromCart(item.product.Iid)}
                          className="text-gray-400 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                        <div className="flex items-center space-x-2 border border-gold/20 rounded bg-black/40 px-1 py-0.5">
                          <button
                            onClick={() => updateQuantity(item.product.Iid, item.quantity - 1)}
                            className="text-gray-400 hover:text-gold p-1"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-mono font-bold w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product.Iid, item.quantity + 1)}
                            className="text-gray-400 hover:text-gold p-1"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer summary */}
            {cartItems.length > 0 && (
              <div className="border-t border-gold/15 bg-black/60 px-6 py-6 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 tracking-wider">Subtotal:</span>
                  <span className="font-serif font-bold text-gold text-lg font-mono">
                    Rs. {cartTotal.toLocaleString()}/-
                  </span>
                </div>
                <div className="text-[11px] text-gray-400 leading-tight">
                  * Shipping, duty, and luxury charges are included. Custom billing breakdown is available at checkout.
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <button
                    onClick={clearCart}
                    className="text-xs tracking-widest uppercase border border-red-500/20 text-red-400 hover:bg-red-950/20 py-3 rounded transition-colors"
                  >
                    Clear Cart
                  </button>
                  <button
                    onClick={handleCheckout}
                    className="flex justify-center items-center space-x-1.5 text-xs tracking-widest uppercase gold-gradient text-black hover:opacity-90 font-bold py-3 rounded transition-all shadow-md shadow-gold/10"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
