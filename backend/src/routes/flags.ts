import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import * as flagService from '../services/flagService';
import { logger } from '../utils/logger';

const createFlagSchema = z.object({
  key: z.string().min(1),
  description: z.string().optional(),
  enabled: z.boolean().optional(),
  rolloutPercentage: z.number().min(0).max(100).optional(),
});

const updateFlagSchema = z.object({
  description: z.string().optional(),
  enabled: z.boolean().optional(),
  rolloutPercentage: z.number().min(0).max(100).optional(),
});

const listFlagsSchema = z.object({
  limit: z.string().transform((val) => parseInt(val, 10)).pipe(z.number().min(1).max(100)).optional(),
  cursor: z.string().optional(),
  search: z.string().optional(),
});

export async function flagRoutes(fastify: FastifyInstance) {
  // Create Flag
  fastify.post('/flags', async (request, reply) => {
    try {
      const body = createFlagSchema.parse(request.body);
      const flag = await flagService.createFlag(body);
      return reply.code(201).send(flag);
    } catch (error: any) {
      if (error.code === 'P2002') { // Prisma unique constraint violation
        return reply.code(409).send({ error: 'Flag with this key already exists' });
      }
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.errors });
      }
      logger.error(error);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  // List Flags
  fastify.get('/flags', async (request, reply) => {
    try {
      const { limit, cursor, search } = listFlagsSchema.parse(request.query);
      const parsedLimit = limit || 10;
      
      const result = await flagService.getFlags(parsedLimit, cursor, search);
      return reply.send(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.errors });
      }
      logger.error(error);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  // Get Flag Detail
  fastify.get('/flags/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const flag = await flagService.getFlagById(id);
    
    if (!flag) {
      return reply.code(404).send({ error: 'Flag not found' });
    }
    return reply.send(flag);
  });

  // Update Flag
  fastify.patch('/flags/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const body = updateFlagSchema.parse(request.body);
      const flag = await flagService.updateFlag(id, body);
      return reply.send(flag);
    } catch (error: any) {
      if (error.code === 'P2025') { // Prisma record not found
        return reply.code(404).send({ error: 'Flag not found' });
      }
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.errors });
      }
      logger.error(error);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });

  // Delete Flag
  fastify.delete('/flags/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      await flagService.deleteFlag(id);
      return reply.code(204).send();
    } catch (error: any) {
      if (error.code === 'P2025') {
        return reply.code(404).send({ error: 'Flag not found' });
      }
      logger.error(error);
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });
}
