export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  badge?: string;
  featured?: boolean;
}

export interface Category {
  id: number;
  name: string;
  image: string;
  slug: string;
}

export interface Testimonial {
  id: number;
  name: string;
  comment: string;
  rating: number;
  avatar?: string;
}
