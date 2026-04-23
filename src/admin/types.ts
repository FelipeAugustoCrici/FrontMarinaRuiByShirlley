export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  promotional_price?: number;
  sku: string;
  stock: number;
  active: boolean;
  featured: boolean;
  category_id?: string;
  collection_id?: string;
  images?: { id: string; url: string; alt: string; is_primary: boolean }[];
  created_at: string;
}

export interface ProductForm {
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number | string;
  promotional_price?: number | string;
  sku: string;
  stock: number | string;
  active: boolean;
  featured: boolean;
  category_id?: string;
}
