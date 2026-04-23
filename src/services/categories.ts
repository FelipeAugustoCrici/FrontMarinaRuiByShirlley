import { api } from './api';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  preview_image: string;
}

export const categoriesService = {
  list: () => api.get<Category[]>('/api/v1/categories'),
};
