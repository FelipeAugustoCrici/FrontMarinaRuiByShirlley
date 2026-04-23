import { api } from './api';

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
  button_text: string;
  button_link: string;
  active: boolean;
}

export const bannersService = {
  list: () => api.get<Banner[]>('/api/v1/banners'),
};
