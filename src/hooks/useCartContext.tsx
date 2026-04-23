import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { cartService } from '../services/cart';
import { useAuthContext } from './useAuthContext';
import type { ApiProduct } from '../components/product/ProductCard';

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  name: string;
  image?: string;
  slug: string;
}

interface CartContextType {
  items: CartItem[];
  count: number;
  total: number;
  isOpen: boolean;
  loading: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: ApiProduct) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);
const GUEST_CART_KEY = 'mrbs_guest_cart';

function loadGuestCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]');
  } catch { return []; }
}

function saveGuestCart(items: CartItem[]) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthContext();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Carrega carrinho ao autenticar
  useEffect(() => {
    if (isAuthenticated) {
      cartService.get()
        .then((cart) => {
          setItems((cart.items ?? []).map((i) => ({
            id: i.id,
            product_id: i.product_id,
            quantity: i.quantity,
            unit_price: i.unit_price,
            name: i.name,
            image: i.image,
            slug: i.slug,
          })));
        })
        .catch(() => {});
    } else {
      setItems(loadGuestCart());
    }
  }, [isAuthenticated]);

  const count = items.reduce((acc, i) => acc + i.quantity, 0);
  const total = items.reduce((acc, i) => acc + i.unit_price * i.quantity, 0);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const addItem = useCallback(async (product: ApiProduct) => {
    const price = product.promotional_price ?? product.price;
    const image = product.images?.find((i) => i.is_primary)?.url ?? product.images?.[0]?.url;

    if (isAuthenticated) {
      setLoading(true);
      try {
        await cartService.addItem(product.id, 1);
        const cart = await cartService.get();
        setItems((cart.items ?? []).map((i) => ({
          id: i.id,
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          name: i.name,
          image: i.image,
          slug: i.slug,
        })));
      } finally {
        setLoading(false);
      }
    } else {
      setItems((prev) => {
        const existing = prev.find((i) => i.product_id === product.id);
        const next = existing
          ? prev.map((i) => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
          : [...prev, { id: product.id, product_id: product.id, quantity: 1, unit_price: price, name: product.name, image, slug: product.slug }];
        saveGuestCart(next);
        return next;
      });
    }
    setIsOpen(true);
  }, [isAuthenticated]);

  const removeItem = useCallback(async (itemId: string) => {
    if (isAuthenticated) {
      setLoading(true);
      try {
        await cartService.removeItem(itemId);
      } finally {
        setLoading(false);
      }
    }
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== itemId);
      if (!isAuthenticated) saveGuestCart(next);
      return next;
    });
  }, [isAuthenticated]);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (quantity <= 0) return removeItem(itemId);
    if (isAuthenticated) {
      setLoading(true);
      try {
        await cartService.updateQuantity(itemId, quantity);
      } finally {
        setLoading(false);
      }
    }
    setItems((prev) => {
      const next = prev.map((i) => i.id === itemId ? { ...i, quantity } : i);
      if (!isAuthenticated) saveGuestCart(next);
      return next;
    });
  }, [isAuthenticated, removeItem]);

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      setLoading(true);
      try { await cartService.clear(); } finally { setLoading(false); }
    }
    setItems([]);
    if (!isAuthenticated) saveGuestCart([]);
  }, [isAuthenticated]);

  return (
    <CartContext.Provider value={{ items, count, total, isOpen, loading, openCart, closeCart, addItem, removeItem, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCartContext must be used within CartProvider');
  return ctx;
}
