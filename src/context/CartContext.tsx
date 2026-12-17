import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import type { ProductItem } from '../data/catalog';
import { useTransition } from './TransitionContext';
import { useStore } from './StoreContext';

const CART_STORAGE_KEY = 'xd_leather_cart_v1';

export interface CartEntry {
  product: ProductItem;
  colorway: string;
  quantity: number;
}

function loadStoredCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartEntry =>
        Boolean(
          entry &&
            typeof entry === 'object' &&
            entry.product &&
            typeof entry.product.id === 'string' &&
            typeof entry.product.price === 'number' &&
            typeof entry.colorway === 'string' &&
            typeof entry.quantity === 'number' &&
            entry.quantity > 0
        )
    );
  } catch {
    return [];
  }
}

interface CartContextValue {
  items: CartEntry[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: ProductItem, colorway?: string, qty?: number) => void;
  removeFromCart: (productId: string, colorway: string) => void;
  updateQuantity: (productId: string, colorway: string, delta: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  selectedProduct: { product: ProductItem; defaultColorway?: string } | null;
  openProductModal: (product: ProductItem, defaultColorway?: string) => void;
  closeProductModal: () => void;
  clearSelectedProductImmediate: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { runPageTransition } = useTransition();
  const { trackAddToCart } = useStore();
  const [items, setItems] = useState<CartEntry[]>(loadStoredCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [items]);
  const [selectedProduct, setSelectedProduct] = useState<{
    product: ProductItem;
    defaultColorway?: string;
  } | null>(null);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback(
    (product: ProductItem, colorway?: string, qty = 1) => {
      const chosenColor = colorway || product.colorways?.[0] || 'Signature Hide';
      trackAddToCart(product.id);
      setItems((prev) => {
        const idx = prev.findIndex(
          (entry) => entry.product.id === product.id && entry.colorway === chosenColor
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          return next;
        }
        return [...prev, { product, colorway: chosenColor, quantity: qty }];
      });
      setIsCartOpen(true);
    },
    [trackAddToCart]
  );

  const removeFromCart = useCallback((productId: string, colorway: string) => {
    setItems((prev) =>
      prev.filter((entry) => !(entry.product.id === productId && entry.colorway === colorway))
    );
  }, []);

  const updateQuantity = useCallback((productId: string, colorway: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId && entry.colorway === colorway
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const openProductModal = useCallback(
    (product: ProductItem, defaultColorway?: string) => {
      runPageTransition(() => {
        setSelectedProduct({ product, defaultColorway });
        window.scrollTo(0, 0);
      });
    },
    [runPageTransition]
  );

  const closeProductModal = useCallback(() => {
    runPageTransition(() => {
      setSelectedProduct(null);
      window.scrollTo(0, 0);
    });
  }, [runPageTransition]);

  const clearSelectedProductImmediate = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      itemCount,
      subtotal,
      selectedProduct,
      openProductModal,
      closeProductModal,
      clearSelectedProductImmediate,
    }),
    [
      items,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      itemCount,
      subtotal,
      selectedProduct,
      openProductModal,
      closeProductModal,
      clearSelectedProductImmediate,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
