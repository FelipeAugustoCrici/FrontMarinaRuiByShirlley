import { api } from './api';

export interface Address {
  id: string;
  zip_code: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  is_default: boolean;
}

export type AddressForm = Omit<Address, 'id' | 'is_default'>;

export const addressesService = {
  list: () => api.get<Address[]>('/api/v1/addresses'),
  create: (data: AddressForm) => api.post<Address>('/api/v1/addresses', data),
  setDefault: (id: string) => api.patch<void>(`/api/v1/addresses/${id}/default`, {}),
  delete: (id: string) => api.delete<void>(`/api/v1/addresses/${id}`),
};
