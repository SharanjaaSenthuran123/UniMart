import { Router } from 'express';
import { checkout, getOrder, listOrders } from '../controllers/orderController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('customer'));
router.post('/checkout', checkout);
router.get('/', listOrders);
router.get('/:id', getOrder);
export default router;
