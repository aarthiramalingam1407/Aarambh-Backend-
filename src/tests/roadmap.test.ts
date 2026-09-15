import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import app from '../app';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database';

describe('Roadmap API', () => {
  let studentId: string;
  const createdRoadmapIds: string[] = [];

  beforeAll(async () => {
    await connectDatabase();

    const existingStudent = await prisma.student.findFirst({
      orderBy: { createdAt: 'asc' },
    });

    if (existingStudent) {
      studentId = existingStudent.id;
      return;
    }

    const createdStudent = await prisma.student.create({
      data: {
        name: 'Roadmap API Test Student',
        email: `roadmap-test-${Date.now()}@example.com`,
      },
    });

    studentId = createdStudent.id;
  });

  afterEach(async () => {
    if (createdRoadmapIds.length === 0) {
      return;
    }

    await prisma.roadmap.deleteMany({
      where: {
        id: {
          in: createdRoadmapIds,
        },
      },
    });

    createdRoadmapIds.length = 0;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await disconnectDatabase();
  });

  it('GET /api/roadmaps returns all roadmaps', async () => {
    const payload = {
      studentId,
      title: 'Roadmap GET All',
      description: 'Roadmap used to verify the fetch-all endpoint.',
      status: 'DRAFT',
    };

    const createResponse = await request(app)
      .post('/api/roadmaps')
      .send(payload)
      .expect(201);

    createdRoadmapIds.push(createResponse.body.data.id);

    const response = await request(app).get('/api/roadmaps').expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.some((roadmap: { id: string }) => roadmap.id === createResponse.body.data.id)).toBe(true);
  });

  it('POST /api/roadmaps creates a roadmap', async () => {
    const payload = {
      studentId,
      title: 'Roadmap POST Create',
      description: 'Roadmap created through the API.',
      status: 'ACTIVE',
    };

    const response = await request(app)
      .post('/api/roadmaps')
      .send(payload)
      .expect(201);

    createdRoadmapIds.push(response.body.data.id);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      studentId,
      title: payload.title,
      description: payload.description,
      status: payload.status,
    });
  });

  it('GET /api/roadmaps/:id returns a roadmap by id', async () => {
    const payload = {
      studentId,
      title: 'Roadmap GET By ID',
      description: 'Roadmap used to verify the fetch-by-id endpoint.',
      status: 'DRAFT',
    };

    const createResponse = await request(app)
      .post('/api/roadmaps')
      .send(payload)
      .expect(201);

    createdRoadmapIds.push(createResponse.body.data.id);

    const response = await request(app)
      .get(`/api/roadmaps/${createResponse.body.data.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: createResponse.body.data.id,
      studentId,
      title: payload.title,
      description: payload.description,
      status: payload.status,
    });
  });

  it('PUT /api/roadmaps/:id updates a roadmap', async () => {
    const payload = {
      studentId,
      title: 'Roadmap PUT Before',
      description: 'Original description before update.',
      status: 'DRAFT',
    };

    const createResponse = await request(app)
      .post('/api/roadmaps')
      .send(payload)
      .expect(201);

    createdRoadmapIds.push(createResponse.body.data.id);

    const updatePayload = {
      title: 'Roadmap PUT After',
      description: 'Updated description after the API call.',
      status: 'COMPLETED',
    };

    const response = await request(app)
      .put(`/api/roadmaps/${createResponse.body.data.id}`)
      .send(updatePayload)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: createResponse.body.data.id,
      studentId,
      title: updatePayload.title,
      description: updatePayload.description,
      status: updatePayload.status,
    });
  });

  it('DELETE /api/roadmaps/:id deletes a roadmap', async () => {
    const payload = {
      studentId,
      title: 'Roadmap DELETE',
      description: 'Roadmap used to verify the delete endpoint.',
      status: 'ARCHIVED',
    };

    const createResponse = await request(app)
      .post('/api/roadmaps')
      .send(payload)
      .expect(201);

    const roadmapId = createResponse.body.data.id;
    createdRoadmapIds.push(roadmapId);

    const response = await request(app)
      .delete(`/api/roadmaps/${roadmapId}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.message).toBe('Roadmap deleted successfully.');
    expect(response.body.data).toMatchObject({
      id: roadmapId,
      studentId,
      title: payload.title,
      status: payload.status,
    });

    const removed = await prisma.roadmap.findUnique({
      where: { id: roadmapId },
    });

    expect(removed).toBeNull();

    const index = createdRoadmapIds.indexOf(roadmapId);
    if (index !== -1) {
      createdRoadmapIds.splice(index, 1);
    }
  });
});
