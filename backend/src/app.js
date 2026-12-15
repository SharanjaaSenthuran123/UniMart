import express from 'express';
import helmet from 'helmet';
import healthRoutes from './routes/health.js';
import { errorHandler, notFound } from './middleware/errors.js';

export const app = express();

app.use(helmet());
// A small body limit is enough for this app and blocks oversized requests.
app.use(express.json({ limit: '10kb' }));

app.use('/api/health', healthRoutes);

app.use(notFound);
app.use(errorHandler);
