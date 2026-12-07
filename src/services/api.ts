import type {
  ApiItemResponse,
  ApiListResponse,
  Category,
  Product,
  SortOrder,
} from '../types/ecommerce.ts';

export interface FetchProductsParams {
  category?: string;
  search?: string;
  sort?: SortOrder;
  featured?: boolean;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = 'Não foi possível carregar os dados da loja.';
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload.error) {
        errorMessage = payload.error;
      }
    } catch {
      // Ignora erro ao parsear corpo de falha
    }
    throw new Error(errorMessage);
  }
  return (await response.json()) as T;
}

export async function fetchProducts(
  params: FetchProductsParams = {},
  signal?: AbortSignal
): Promise<Product[]> {
  const query = new URLSearchParams();

  if (params.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.sort) {
    query.set('sort', params.sort);
  }
  if (typeof params.featured === 'boolean') {
    query.set('featured', String(params.featured));
  }

  const queryString = query.toString();
  const url = queryString ? `/api/products?${queryString}` : '/api/products';
  const res = await fetch(url, { signal });
  const payload = await handleResponse<ApiListResponse<Product>>(res);
  return payload.data;
}

export async function fetchProductById(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, { signal });
  const payload = await handleResponse<ApiItemResponse<Product>>(res);
  return payload.data;
}

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  const res = await fetch('/api/categories', { signal });
  const payload = await handleResponse<ApiListResponse<Category>>(res);
  return payload.data;
}
