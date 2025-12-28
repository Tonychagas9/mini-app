import fastify from 'fastify';
import cors from '@fastify/cors';
import { flagRoutes } from './routes/flags';
import { evaluateRoutes } from './routes/evaluate';
import { monitoringRoutes } from './routes/monitoring';
import { logger } from './utils/logger';

const app = fastify({
  logger: logger,
  genReqId: () => crypto.randomUUID(), // Ensure request ID
});

app.register(cors, {
  origin: '*', // Allow all for dev
});

app.register(flagRoutes);
app.register(evaluateRoutes);
app.register(monitoringRoutes);

// Health check
app.get('/health', async () => {
  return { status: 'ok' };
});

export default app;
