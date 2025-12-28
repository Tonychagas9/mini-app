import { FastifyInstance } from 'fastify';
import process from 'process';

export async function monitoringRoutes(fastify: FastifyInstance) {
  fastify.get('/metrics', async (request, reply) => {
    const memoryUsage = process.memoryUsage();
    
    const metrics = {
      status: 'up',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      memory: {
        rss: Math.round(memoryUsage.rss / 1024 / 1024) + 'MB',
        heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + 'MB',
        heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + 'MB',
      },
      // In a real app, we would expose prometheus metrics here
      system: {
        nodeVersion: process.version,
        platform: process.platform,
      }
    };
    
    return reply.send(metrics);
  });
}
