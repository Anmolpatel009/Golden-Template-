"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
  sku: string | null;
  quantity: number;
  minimumOrderQuantity: number;
  availableQuantity: number;
};

export type CartProductInput = Omit<CartLine, "quantity">;

type CartContextValue = {
  items: CartLine[];
  itemCount: number;
  subtotal: number;
  hydrated: boolean;
  addItem: (product: CartProductInput, quantity: number) => boolean;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "golden-template-apparel-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as CartLine[];
        if (Array.isArray(parsed)) {
          setItems(parsed.filter((item) => item && typeof item.productId === "string"));
        }
      }
    } catch (error) {
      console.error("Unable to restore the storefront cart:", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Unable to persist the storefront cart:", error);
    }
  }, [hydrated, items]);

  const addItem = useCallback((product: CartProductInput, requestedQuantity: number) => {
    const minimum = Math.max(1, product.minimumOrderQuantity || 1);
    const quantity = Math.max(minimum, Math.floor(requestedQuantity));
    if (product.availableQuantity < quantity) return false;
    const existing = items.find((line) => line.productId === product.productId);
    if (existing && existing.quantity + quantity > product.availableQuantity) return false;

    setItems((current) => {
      const currentLine = current.find((line) => line.productId === product.productId);
      if (!currentLine) return [...current, { ...product, quantity }];
      const nextQuantity = currentLine.quantity + quantity;
      if (nextQuantity > product.availableQuantity) return current;
      return current.map((line) =>
        line.productId === product.productId ? { ...line, quantity: nextQuantity } : line,
      );
    });
    return true;
  }, [items]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      current.map((line) => {
        if (line.productId !== productId) return line;
        const next = Math.max(line.minimumOrderQuantity, Math.floor(quantity));
        return { ...line, quantity: Math.min(next, line.availableQuantity) };
      }),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((line) => line.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    hydrated,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }), [items, hydrated, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
