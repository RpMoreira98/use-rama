import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  Category,
  Product,
  ProductQueryFilters,
} from '../types/product.types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'src', 'server', 'data');

/**
 * Camada de serviço responsável pelo acesso aos dados de produtos e categorias.
 * Atualmente lê arquivos JSON locais, mas mantém interface assíncrona pronta para
 * substituição transparente por PostgreSQL ou MongoDB.
 */
export class ProductService {
  private async readJsonFile<T>(filename: string): Promise<T> {
    const filePath = path.resolve(DATA_DIR, filename);
    if (!filePath.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Caminho de dados inválido.');
    }
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  }

  public async getCategories(): Promise<Category[]> {
    return this.readJsonFile<Category[]>('categories.json');
  }

  public async getProducts(filters: ProductQueryFilters = {}): Promise<Product[]> {
    const products = await this.readJsonFile<Product[]>('products.json');

    let result = [...products];

    if (filters.category && filters.category !== 'all') {
      const normalizedCategory = filters.category.trim().toLowerCase();
      result = result.filter(
        (product) => product.category.toLowerCase() === normalizedCategory
      );
    }

    if (typeof filters.featured === 'boolean') {
      result = result.filter((product) => product.featured === filters.featured);
    }

    if (filters.search && filters.search.trim().length > 0) {
      const term = filters.search.trim().toLowerCase();
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(term) ||
          product.description.toLowerCase().includes(term) ||
          product.categoryLabel.toLowerCase().includes(term)
      );
    }

    switch (filters.sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    return result;
  }

  public async getProductById(idOrSlug: string): Promise<Product | null> {
    const normalized = idOrSlug.trim().toLowerCase();
    if (!normalized) {
      return null;
    }

    const products = await this.readJsonFile<Product[]>('products.json');
    const found = products.find(
      (item) =>
        item.id.toLowerCase() === normalized ||
        item.slug.toLowerCase() === normalized
    );

    return found ?? null;
  }
}

export const productService = new ProductService();
