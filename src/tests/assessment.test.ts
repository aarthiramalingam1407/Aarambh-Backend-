import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import app from '../app';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database';

describe('Assessment API', () => {
  const createdAssessmentIds: string[] = [];

  beforeAll(async () => {
    await connectDatabase();
  });

  afterEach(async () => {
    if (createdAssessmentIds.length === 0) {
      return;
    }

    await prisma.assessment.deleteMany({
      where: {
        id: {
          in: createdAssessmentIds,
        },
      },
    });

    createdAssessmentIds.length = 0;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await disconnectDatabase();
  });

  it('GET /api/assessments returns all assessments', async () => {
    const payload = {
      title: 'Assessment GET All',
      description: 'Assessment used to verify the fetch-all endpoint.',
    };

    const createResponse = await request(app)
      .post('/api/assessments')
      .send(payload)
      .expect(201);

    createdAssessmentIds.push(createResponse.body.data.id);

    const response = await request(app).get('/api/assessments').expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.some((assessment: { id: string }) => assessment.id === createResponse.body.data.id)).toBe(true);
  });

  it('POST /api/assessments creates an assessment', async () => {
    const payload = {
      title: 'Assessment POST Create',
      description: 'Assessment created through the API.',
    };

    const response = await request(app)
      .post('/api/assessments')
      .send(payload)
      .expect(201);

    createdAssessmentIds.push(response.body.data.id);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      title: payload.title,
      description: payload.description,
    });
  });

  it('GET /api/assessments/:id returns an assessment by id', async () => {
    const payload = {
      title: 'Assessment GET By ID',
      description: 'Assessment used to verify the fetch-by-id endpoint.',
    };

    const createResponse = await request(app)
      .post('/api/assessments')
      .send(payload)
      .expect(201);

    createdAssessmentIds.push(createResponse.body.data.id);

    const response = await request(app)
      .get(`/api/assessments/${createResponse.body.data.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: createResponse.body.data.id,
      title: payload.title,
      description: payload.description,
    });
  });

  it('PUT /api/assessments/:id updates an assessment', async () => {
    const payload = {
      title: 'Assessment PUT Before',
      description: 'Original description before update.',
    };

    const createResponse = await request(app)
      .post('/api/assessments')
      .send(payload)
      .expect(201);

    createdAssessmentIds.push(createResponse.body.data.id);

    const updatePayload = {
      title: 'Assessment PUT After',
      description: 'Updated description after the API call.',
    };

    const response = await request(app)
      .put(`/api/assessments/${createResponse.body.data.id}`)
      .send(updatePayload)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: createResponse.body.data.id,
      title: updatePayload.title,
      description: updatePayload.description,
    });
  });

  it('DELETE /api/assessments/:id deletes an assessment', async () => {
    const payload = {
      title: 'Assessment DELETE',
      description: 'Assessment used to verify the delete endpoint.',
    };

    const createResponse = await request(app)
      .post('/api/assessments')
      .send(payload)
      .expect(201);

    const assessmentId = createResponse.body.data.id;
    createdAssessmentIds.push(assessmentId);

    const response = await request(app)
      .delete(`/api/assessments/${assessmentId}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: assessmentId,
      title: payload.title,
      description: payload.description,
    });

    const removed = await prisma.assessment.findUnique({
      where: { id: assessmentId },
    });

    expect(removed).toBeNull();

    const index = createdAssessmentIds.indexOf(assessmentId);
    if (index !== -1) {
      createdAssessmentIds.splice(index, 1);
    }
  });

  it('GET /api/assessments/:id rejects invalid UUID', async () => {
    const response = await request(app)
      .get('/api/assessments/not-a-valid-uuid')
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment ID must be a valid UUID.');
  });

  it('POST /api/assessments rejects missing title', async () => {
    const response = await request(app)
      .post('/api/assessments')
      .send({
        description: 'Missing title should trigger validation.',
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment title is required.');
  });

  it('POST /api/assessments rejects invalid title', async () => {
    const response = await request(app)
      .post('/api/assessments')
      .send({
        title: '   ',
        description: 'Whitespace title should trigger validation.',
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment title is required.');
  });

  it('PUT /api/assessments/:id rejects invalid title', async () => {
    const createResponse = await request(app)
      .post('/api/assessments')
      .send({
        title: 'Assessment Update Validation',
        description: 'Original description.',
      })
      .expect(201);

    createdAssessmentIds.push(createResponse.body.data.id);

    const response = await request(app)
      .put(`/api/assessments/${createResponse.body.data.id}`)
      .send({
        title: '   ',
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment title must be a non-empty string when provided.');
  });

  it('GET /api/assessments/:id returns 404 for missing assessment', async () => {
    const randomId = '11111111-1111-4111-8111-111111111111';

    const response = await request(app)
      .get(`/api/assessments/${randomId}`)
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment not found.');
  });

  it('PUT /api/assessments/:id returns 404 for missing assessment', async () => {
    const randomId = '22222222-2222-4222-8222-222222222222';

    const response = await request(app)
      .put(`/api/assessments/${randomId}`)
      .send({
        title: 'Updated Assessment',
      })
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment not found.');
  });

  it('DELETE /api/assessments/:id returns 404 for missing assessment', async () => {
    const randomId = '33333333-3333-4333-8333-333333333333';

    const response = await request(app)
      .delete(`/api/assessments/${randomId}`)
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment not found.');
  });
});
