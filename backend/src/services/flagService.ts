import { prisma } from '../utils/db';
import { FeatureFlag } from '@prisma/client';
import { EventEmitter } from 'events';
import { logger } from '../utils/logger';

// Simple in-memory event bus
export const eventBus = new EventEmitter();

// In a real system, this would publish to RabbitMQ/Kafka/SNS
eventBus.on('flag_updated', (flag: FeatureFlag) => {
  logger.info({ msg: 'Flag updated event published', flagId: flag.id, key: flag.key });
});

export const createFlag = async (data: {
  key: string;
  description?: string;
  enabled?: boolean;
  rolloutPercentage?: number;
}) => {
  const flag = await prisma.featureFlag.create({
    data,
  });
  eventBus.emit('flag_created', flag);
  return flag;
};

export const getFlags = async (limit: number = 10, cursor?: string, search?: string) => {
  const where = search ? {
    OR: [
      { key: { contains: search } },
      { description: { contains: search } }
    ]
  } : undefined;

  const items = await prisma.featureFlag.findMany({
    take: limit + 1, // Fetch one more to check if there is a next page
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    where,
    orderBy: { createdAt: 'desc' },
  });

  let nextCursor: string | undefined = undefined;
  if (items.length > limit) {
    const nextItem = items.pop();
    nextCursor = nextItem?.id;
  }

  return { items, nextCursor };
};

export const getFlagById = async (id: string) => {
  return prisma.featureFlag.findUnique({
    where: { id },
  });
};

export const getFlagByKey = async (key: string) => {
  return prisma.featureFlag.findUnique({
    where: { key },
  });
};

export const updateFlag = async (
  id: string,
  data: {
    description?: string;
    enabled?: boolean;
    rolloutPercentage?: number;
  }
) => {
  return prisma.featureFlag.update({
    where: { id },
    data,
  });
};

export const deleteFlag = async (id: string) => {
  const flag = await prisma.featureFlag.delete({
    where: { id },
  });
  eventBus.emit('flag_deleted', flag);
  return flag;
};

eventBus.on('flag_deleted', (flag: FeatureFlag) => {
  const event = {
    type: 'FLAG_DELETED',
    timestamp: new Date().toISOString(),
    payload: { id: flag.id, key: flag.key }
  };
  logger.info({ msg: 'Event published', event });
  fs.appendFileSync(eventLogPath, JSON.stringify(event) + '\n');
});
