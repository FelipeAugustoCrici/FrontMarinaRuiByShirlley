import { api } from './api';

export type PaymentMethod = 'pix' | 'credit_card' | 'boleto';

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Order {
  id: string;
  status: string;
  total: number;
  subtotal: number;
  payment_method: PaymentMethod;
  payment_status: string;
  items: OrderItem[];
  created_at: string;
}

export const ordersService = {
  create: (address_id: string, payment_method: PaymentMethod) =>
    api.post<Order>('/api/v1/orders', { address_id, payment_method }),
  list: () => api.get<Order[]>('/api/v1/orders'),
  get: (id: string) => api.get<Order>(`/api/v1/orders/${id}`),
};
