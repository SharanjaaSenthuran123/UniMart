import express from 'express';
import helmet from 'helmet';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { originCheck } from './middleware/originCheck.js';
import { sessionMiddleware } from './middleware/session.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import healthRoutes from './routes/health.js';
import productRoutes from './routes/products.js';

export const app = express();

// HSTS is off in development: on localhost it would affect your other local projects.
app.use(helmet({ strictTransportSecurity: false }));
app.use(originCheck);

// Product pictures: plain files from backend/public/product-images. No directory listing,
// no hidden files, and the strict policy means even an SVG opened directly cannot run scripts.
app.use(
  '/api/product-images',
  express.static(config.productImagesDir, {
    index: false,
    dotfiles: 'ignore',
    maxAge: '1d',
    setHeaders: (res) => res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox"),
  }),
);
// A small body limit is enough for this app and blocks oversized requests.
app.use(express.json({ limit: '10kb' }));
app.use(sessionMiddleware());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);
