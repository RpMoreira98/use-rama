export type CategorySlug =
  | 'vestidos'
  | 'blusas'
  | 'calcas'
  | 'saias'
  | 'conjuntos'
  | 'acessorios';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  description: string;
  composition: string;
  care: string;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  featured: boolean;
  isNew: boolean;
  stock: number;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
  featured: boolean;
}

export type SortOrder = 'newest' | 'price-asc' | 'price-desc';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: ProductColor;
  quantity: number;
  categoryLabel: string;
}

export interface CustomerCheckoutInfo {
  name: string;
  address: string;
  notes?: string;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
}

export interface ApiItemResponse<T> {
  data: T;
}
