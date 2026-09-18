import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import app from '../app';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database';

describe('Roadmap Topic API', () => {
  let studentId: string;
  const createdRoadmapIds: string[] = [];
  const createdRoadmapTopicIds: string[] = [];

  const createTemporaryRoadmap = async (label: string) => {
    const roadmap = await prisma.roadmap.create({
      data: {
        studentId,
        title: `Roadmap Topic Test ${label} ${Date.now()}`,
        description: 'Temporary roadmap created for roadmap topic API tests.',
        status: 'DRAFT',
      },
    });

    createdRoadmapIds.push(roadmap.id);
    return roadmap;
  };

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
        name: 'Roadmap Topic API Test Student',
        email: `roadmap-topic-test-${Date.now()}@example.com`,
      },
    });

    studentId = createdStudent.id;
  });

  afterEach(async () => {
    if (createdRoadmapTopicIds.length > 0) {
      await prisma.roadmapTopic.deleteMany({
        where: {
          id: {
            in: createdRoadmapTopicIds,
          },
        },
      });

      createdRoadmapTopicIds.length = 0;
    }

    if (createdRoadmapIds.length > 0) {
      await prisma.roadmap.deleteMany({
        where: {
          id: {
            in: createdRoadmapIds,
          },
        },
      });

      createdRoadmapIds.length = 0;
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await disconnectDatabase();
  });

  it('GET /api/roadmap-topics returns all roadmap topics', async () => {
    const roadmap = await createTemporaryRoadmap('GET All');

    const createResponse = await request(app)
      .post('/api/roadmap-topics')
      .send({
        roadmapId: roadmap.id,
        title: 'Roadmap Topic GET All',
        description: 'Used to verify the fetch-all endpoint.',
        position: 1,
        estimatedMinutes: 20,
      })
      .expect(201);

    createdRoadmapTopicIds.push(createResponse.body.data.id);

    const response = await request(app).get('/api/roadmap-topics').expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.some((topic: { id: string }) => topic.id === createResponse.body.data.id)).toBe(true);
  });

  it('POST /api/roadmap-topics creates a roadmap topic', async () => {
    const roadmap = await createTemporaryRoadmap('POST Create');

    const payload = {
      roadmapId: roadmap.id,
      title: 'Roadmap Topic POST Create',
      description: 'Created through the API.',
      position: 1,
      estimatedMinutes: 25,
    };

    const response = await request(app)
      .post('/api/roadmap-topics')
      .send(payload)
      .expect(201);

    createdRoadmapTopicIds.push(response.body.data.id);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      roadmapId: roadmap.id,
      title: payload.title,
      description: payload.description,
      position: payload.position,
      estimatedMinutes: payload.estimatedMinutes,
    });
  });

  it('GET /api/roadmap-topics/:id returns a roadmap topic by id', async () => {
    const roadmap = await createTemporaryRoadmap('GET By ID');

    const createResponse = await request(app)
      .post('/api/roadmap-topics')
      .send({
        roadmapId: roadmap.id,
        title: 'Roadmap Topic GET By ID',
        description: 'Used to verify the fetch-by-id endpoint.',
        position: 1,
        estimatedMinutes: 30,
      })
      .expect(201);

    createdRoadmapTopicIds.push(createResponse.body.data.id);

    const response = await request(app)
      .get(`/api/roadmap-topics/${createResponse.body.data.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: createResponse.body.data.id,
      roadmapId: roadmap.id,
      title: 'Roadmap Topic GET By ID',
      description: 'Used to verify the fetch-by-id endpoint.',
      position: 1,
      estimatedMinutes: 30,
    });
  });

  it('PUT /api/roadmap-topics/:id updates a roadmap topic', async () => {
    const roadmap = await createTemporaryRoadmap('PUT Update');

    const createResponse = await request(app)
      .post('/api/roadmap-topics')
      .send({
        roadmapId: roadmap.id,
        title: 'Roadmap Topic PUT Before',
        description: 'Original description before update.',
        position: 1,
        estimatedMinutes: 40,
      })
      .expect(201);

    createdRoadmapTopicIds.push(createResponse.body.data.id);

    const updatePayload = {
      title: 'Roadmap Topic PUT After',
      description: 'Updated description after the API call.',
      position: 2,
      estimatedMinutes: 55,
    };

    const response = await request(app)
      .put(`/api/roadmap-topics/${createResponse.body.data.id}`)
      .send(updatePayload)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: createResponse.body.data.id,
      roadmapId: roadmap.id,
      title: updatePayload.title,
      description: updatePayload.description,
      position: updatePayload.position,
      estimatedMinutes: updatePayload.estimatedMinutes,
    });
  });

  it('DELETE /api/roadmap-topics/:id deletes a roadmap topic', async () => {
    const roadmap = await createTemporaryRoadmap('DELETE');

    const createResponse = await request(app)
      .post('/api/roadmap-topics')
      .send({
        roadmapId: roadmap.id,
        title: 'Roadmap Topic DELETE',
        description: 'Used to verify the delete endpoint.',
        position: 1,
        estimatedMinutes: 35,
      })
      .expect(201);

    const topicId = createResponse.body.data.id;
    createdRoadmapTopicIds.push(topicId);

    const response = await request(app)
      .delete(`/api/roadmap-topics/${topicId}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: topicId,
      roadmapId: roadmap.id,
      title: 'Roadmap Topic DELETE',
      description: 'Used to verify the delete endpoint.',
      position: 1,
      estimatedMinutes: 35,
    });

    const deletedRoadmapTopic = await prisma.roadmapTopic.findUnique({
      where: { id: topicId },
    });

    expect(deletedRoadmapTopic).toBeNull();

    const topicIndex = createdRoadmapTopicIds.indexOf(topicId);
    if (topicIndex !== -1) {
      createdRoadmapTopicIds.splice(topicIndex, 1);
    }
  });
});
