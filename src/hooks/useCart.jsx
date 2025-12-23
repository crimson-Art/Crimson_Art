import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [total, setTotal] = useState(0);
  const { user } = useAuth();

  // Load cart from local storage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart from local storage', e);
        localStorage.removeItem('cart');
      }
    }
  }, []);

  // Save cart to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Calculate total
    const newTotal = cart.reduce((sum, item) => {
        const price = item.price || 0;
        const quantity = item.quantity || 1;
        // Handle extra price for options if they exist
        const extraPrice = item.selectedOption?.extraPrice || 0;
        return sum + ((parseFloat(price) + parseFloat(extraPrice)) * quantity);
    }, 0);
    setTotal(newTotal);
  }, [cart]);

  const addToCart = (product, quantity = 1, selectedOption = null) => {
    setCart(prevCart => {
      // Create a unique key for the item based on ID and selected option
      const itemKey = selectedOption 
        ? `${product.id}-${selectedOption.id}`
        : product.id;

      const existingItemIndex = prevCart.findIndex(item => {
        const currentItemKey = item.selectedOption 
          ? `${item.id}-${item.selectedOption.id}`
          : item.id;
        return currentItemKey === itemKey;
      });

      if (existingItemIndex > -1) {
        // Update quantity if item exists
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += quantity;
        return newCart;
      } else {
        // Add new item
        return [...prevCart, { ...product, quantity, selectedOption }];
      }
    });
    setIsOpen(true);
  };

  const removeFromCart = (itemId, optionId = null) => {
    setCart(prevCart => prevCart.filter(item => {
      if (optionId) {
        // If removing specific variant
        return !(item.id === itemId && item.selectedOption?.id === optionId);
      }
      // Fallback for simple items
      return item.id !== itemId;
    }));
  };

  const updateQuantity = (itemId, quantity, optionId = null) => {
    if (quantity < 1) return;
    setCart(prevCart => prevCart.map(item => {
      const match = optionId 
        ? (item.id === itemId && item.selectedOption?.id === optionId)
        : (item.id === itemId);
      
      if (match) {
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart, 
      total,
      isOpen,
      setIsOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};