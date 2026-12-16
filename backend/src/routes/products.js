import { Router } from 'express';
import { getProduct, listProducts } from '../controllers/productController.js';
import { productLimiter, searchLimiter } from '../middleware/rateLimits.js';

const router = Router();

router.get('/', searchLimiter, listProducts);
router.get('/:id', productLimiter, getProduct);

export default router;
