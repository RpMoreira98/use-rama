import type { NextFunction, Request, Response } from 'express';
import { productService } from '../services/product.service.ts';
import type { SortOrder } from '../types/product.types.ts';

const VALID_SORTS = new Set<SortOrder>(['newest', 'price-asc', 'price-desc']);

export async function listProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const category =
      typeof req.query.category === 'string' ? req.query.category : undefined;
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    const rawSort =
      typeof req.query.sort === 'string' ? req.query.sort : 'newest';
    const sort: SortOrder = VALID_SORTS.has(rawSort as SortOrder)
      ? (rawSort as SortOrder)
      : 'newest';
    const featured =
      req.query.featured === 'true'
        ? true
        : req.query.featured === 'false'
          ? false
          : undefined;

    const products = await productService.getProducts({
      category,
      search,
      sort,
      featured,
    });

    res.json({
      data: products,
      total: products.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const product = await productService.getProductById(id);

    if (!product) {
      res.status(404).json({
        error: 'Produto não encontrado.',
      });
      return;
    }

    res.json({ data: product });
  } catch (error) {
    next(error);
  }
}

export async function listCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categories = await productService.getCategories();
    res.json({
      data: categories,
      total: categories.length,
    });
  } catch (error) {
    next(error);
  }
}
