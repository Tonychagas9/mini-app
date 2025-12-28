import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import * as flagService from '../services/flagService';
import { evaluateFlag } from '../services/evaluationService';

const evaluateQuerySchema = z.object({
  key: z.string().min(1),
  userId: z.string().min(1),
});

export async function evaluateRoutes(fastify: FastifyInstance) {
  fastify.get('/evaluate', async (request, reply) => {
    try {
      const { key, userId } = evaluateQuerySchema.parse(request.query);
      
      const flag = await flagService.getFlagByKey(key);
      
      if (!flag) {
        // If flag doesn't exist, default to false (or 404? Requirement implies logic based on enabled/rollout)
        // Usually, if a flag is missing, we treat it as disabled or return 404. 
        // Let's return 404 to be explicit, or just active=false with a note.
        // Requirement says "devolve se a flag está ativa".
        return reply.code(404).send({ error: 'Flag not found' });
      }

      const active = evaluateFlag(flag.key, userId, flag.enabled, flag.rolloutPercentage);
      
      return reply.send({ 
        active, 
        reason: {
          enabled: flag.enabled,
          rolloutPercentage: flag.rolloutPercentage
        }
      });

    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.errors });
      }
      return reply.code(500).send({ error: 'Internal Server Error' });
    }
  });
}
