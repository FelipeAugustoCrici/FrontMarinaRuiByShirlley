import { api } from './api';
import type { ApiProduct } from '../components/product/ProductCard';

export interface ProductsParams {
  category_id?: string;
  collection_id?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedProducts {
  data: ApiProduct[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const productsService = {
  list: (params?: ProductsParams) => {
    const qs = new URLSearchParams();
    if (params?.category_id) qs.set('category_id', params.category_id);
    if (params?.collection_id) qs.set('collection_id', params.collection_id);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return api.getPaginated<PaginatedProducts>(`/api/v1/products${query ? `?${query}` : ''}`);
  },

  featured: () => api.getPaginated<PaginatedProducts>('/api/v1/products/featured'),

  getBySlug: (slug: string) => api.get<ApiProduct>(`/api/v1/products/${slug}`),
};
