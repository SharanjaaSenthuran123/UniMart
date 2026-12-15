import { Router } from 'express';
import { db } from '../database/db.js';

const router = Router();

router.get('/', (req, res) => {
  // Fails if the tables have not been created.
  db.prepare('SELECT 1 FROM products LIMIT 1').get();
  res.json({ status: 'ok', database: 'ok' });
});

export default router;
