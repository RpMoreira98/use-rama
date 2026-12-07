import { Router } from 'express';
import {
  getProductById,
  listCategories,
  listProducts,
} from '../controllers/product.controller.ts';

const productRouter = Router();

productRouter.get('/products', listProducts);
productRouter.get('/products/:id', getProductById);
productRouter.get('/categories', listCategories);

export default productRouter;
