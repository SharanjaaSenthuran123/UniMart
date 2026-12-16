import { Router } from 'express';
import { addItem, getCart, removeItem, updateItem } from '../controllers/cartController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('customer'));
router.get('/', getCart);
router.post('/items', addItem);
router.put('/items/:productId', updateItem);
router.delete('/items/:productId', removeItem);
export default router;
