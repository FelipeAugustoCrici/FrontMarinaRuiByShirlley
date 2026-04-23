import { api } from './api';

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  name: string;
  slug: string;
  image: string;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
}

export const cartService = {
  get: () => api.get<Cart>('/api/v1/cart'),
  addItem: (product_id: string, quantity: number) =>
    api.post<void>('/api/v1/cart/items', { product_id, quantity }),
  removeItem: (itemId: string) =>
    api.delete<void>(`/api/v1/cart/items/${itemId}`),
  updateQuantity: (itemId: string, quantity: number) =>
    api.patch<void>(`/api/v1/cart/items/${itemId}`, { quantity }),
  clear: () => api.delete<void>('/api/v1/cart'),
};
