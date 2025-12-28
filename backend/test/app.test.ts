import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../src/app';
import { prisma } from '../src/utils/db';

describe('Feature Flags API', () => {
  
  beforeAll(async () => {
    await app.ready();
    // Cleanup db
    await prisma.featureFlag.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  it('should create a new flag', async () => {
    const response = await supertest(app.server)
      .post('/flags')
      .send({
        key: 'new-feature',
        description: 'A new feature',
        enabled: true,
        rolloutPercentage: 50
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.key).toBe('new-feature');
  });

  it('should not allow duplicate keys', async () => {
    const response = await supertest(app.server)
      .post('/flags')
      .send({
        key: 'new-feature',
        description: 'Duplicate',
      });

    expect(response.status).toBe(409);
  });

  it('should list flags', async () => {
    const response = await supertest(app.server).get('/flags');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('items');
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items.length).toBeGreaterThan(0);
  });

  it('should validate query params', async () => {
    const response = await supertest(app.server).get('/flags?limit=invalid');
    expect(response.status).toBe(400);
  });

  it('should update a flag', async () => {
    // First create one
    const createRes = await supertest(app.server).post('/flags').send({
      key: 'update-me',
      rolloutPercentage: 10
    });
    const id = createRes.body.id;

    const response = await supertest(app.server)
      .patch(`/flags/${id}`)
      .send({
        rolloutPercentage: 100,
        enabled: true
      });

    expect(response.status).toBe(200);
    expect(response.body.rolloutPercentage).toBe(100);
  });

  it('should evaluate deterministically', async () => {
    // Create a flag with 50% rollout
    await supertest(app.server).post('/flags').send({
      key: 'eval-test',
      enabled: true,
      rolloutPercentage: 50
    });

    const userId1 = 'user-123';
    const res1 = await supertest(app.server).get(`/evaluate?key=eval-test&userId=${userId1}`);
    const res2 = await supertest(app.server).get(`/evaluate?key=eval-test&userId=${userId1}`);

    expect(res1.status).toBe(200);
    expect(res1.body.active).toBe(res2.body.active);
  });
});
