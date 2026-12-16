import { Router } from 'express';
import { listProducts } from '../controllers/productController.js';
import { searchLimiter } from '../middleware/rateLimits.js';

const router = Router();

router.get('/', searchLimiter, listProducts);

export default router;
