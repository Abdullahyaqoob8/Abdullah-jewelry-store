'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface IProduct {
  Iid: number;
  weight: number;
  type: 'gold' | 'silver' | 'platinum' | 'other';
  category: string;
  stock: number;
  image: string;
  price: number;
  makingCharges: number;
}

export interface ICartItem {
  product: IProduct;
  quantity: number;
}

interface ICartContext {
  cartItems: ICartItem[];
  addToCart: (product: IProduct, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<ICartContext | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<ICartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from local storage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('luxury_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart storage', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save cart to local storage when it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('luxury_cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isLoaded]);

  const addToCart = (product: IProduct, quantity: number = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.product.Iid === product.Iid);
      if (existingItem) {
        // Limit max quantity to 10 as per original PHP cart1.php logic
        const newQty = Math.min(existingItem.quantity + quantity, 10);
        return prevItems.map((item) =>
          item.product.Iid === product.Iid ? { ...item, quantity: newQty } : item
        );
      }
      return [...prevItems, { product, quantity: Math.min(quantity, 10) }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.product.Iid !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;
    const cleanQty = Math.min(Math.max(quantity, 1), 10);
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product.Iid === productId ? { ...item, quantity: cleanQty } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
