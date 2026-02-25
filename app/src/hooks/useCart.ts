import { useState } from 'react';
import type { CartItem, Product, SizeOption } from '@/types';

export function useCart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (product: Product, size: SizeOption, quantity: number = 1) => {
    setCartItems(prev => {
      const existingItem = prev.find(
        item => item.product.id === product.id && item.size.id === size.id
      );

      if (existingItem) {
        return prev.map(item =>
          item.product.id === product.id && item.size.id === size.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prev, { product, size, quantity }];
    });
  };

  const removeFromCart = (productId: string, sizeId: string) => {
    setCartItems(prev => 
      prev.filter(item => !(item.product.id === productId && item.size.id === sizeId))
    );
  };

  const updateQuantity = (productId: string, sizeId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, sizeId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.product.id === productId && item.size.id === sizeId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.size.price * item.quantity;
    }, 0);
  };

  const getItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount,
  };
}
