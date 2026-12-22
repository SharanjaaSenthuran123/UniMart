import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getStats,
  listAdminOrders,
  listAdminProducts,
  listCustomers,
  listImages,
  updateOrderStatus,
  updateProduct,
} from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Applies to every admin route in this file, including ones added later (T22).
router.use(requireAuth, requireRole('admin'));

router.get('/ping', (req, res) => res.json({ message: 'Admin access confirmed' }));
router.get('/stats', getStats);
router.get('/images', listImages);

router.get('/products', listAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/orders', listAdminOrders);
router.patch('/orders/:id/status', updateOrderStatus);

router.get('/customers', listCustomers);

export default router;
