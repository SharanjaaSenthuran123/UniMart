import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Applies to every admin route in this file, including ones added later (T22).
router.use(requireAuth, requireRole('admin'));

router.get('/ping', (req, res) => res.json({ message: 'Admin access confirmed' }));

export default router;
