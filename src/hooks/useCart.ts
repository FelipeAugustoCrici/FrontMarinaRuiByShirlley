import { useState } from 'react';
import type { Product } from '../types';

export function useCart() {
  const [items, setItems] = useState<Product[]>([]);

  const addItem = (product: Product) => setItems((prev) => [...prev, product]);
  const removeItem = (id: number) => setItems((prev) => prev.filter((p) => p.id !== id));
  const count = items.length;

  return { items, addItem, removeItem, count };
}
