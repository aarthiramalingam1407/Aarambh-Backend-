import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import app from '../app';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database';

describe('Assessment Result API', () => {
  const createdStudentIds: string[] = [];
  const createdAssessmentIds: string[] = [];
  const createdResultIds: string[] = [];
  let testSequence = 0;

  const createTemporaryStudent = async (label: string) => {
    testSequence += 1;

    const student = await prisma.student.create({
      data: {
        name: `Assessment Result Test Student ${label} ${testSequence}`,
        email: `assessment-result-test-${Date.now()}-${testSequence}@example.com`,
      },
    });

    createdStudentIds.push(student.id);
    return student;
  };

  const createTemporaryAssessment = async (label: string) => {
    testSequence += 1;

    const assessment = await prisma.assessment.create({
      data: {
        title: `Assessment Result Test ${label} ${testSequence}`,
        description: 'Temporary assessment created for assessment result API tests.',
      },
    });

    createdAssessmentIds.push(assessment.id);
    return assessment;
  };

  const createTemporaryResult = async (studentId: string, assessmentId: string) => {
    const response = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId,
        assessmentId,
        score: 7.5,
        maxScore: 10,
        answers: { first: 'A', second: 'B' },
        completedAt: '2026-09-19T10:00:00.000Z',
      })
      .expect(201);

    createdResultIds.push(response.body.data.id);
    return response.body.data;
  };

  const createTemporaryResultContext = async (label: string) => {
    const student = await createTemporaryStudent(label);
    const assessment = await createTemporaryAssessment(label);
    const result = await createTemporaryResult(student.id, assessment.id);

    return { student, assessment, result };
  };

  beforeAll(async () => {
    await connectDatabase();
  });

  afterEach(async () => {
    if (createdResultIds.length > 0) {
      await prisma.assessmentResult.deleteMany({
        where: {
          id: {
            in: createdResultIds,
          },
        },
      });

      createdResultIds.length = 0;
    }

    if (createdAssessmentIds.length > 0) {
      await prisma.assessment.deleteMany({
        where: {
          id: {
            in: createdAssessmentIds,
          },
        },
      });

      createdAssessmentIds.length = 0;
    }

    if (createdStudentIds.length > 0) {
      await prisma.student.deleteMany({
        where: {
          id: {
            in: createdStudentIds,
          },
        },
      });

      createdStudentIds.length = 0;
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await disconnectDatabase();
  });

  it('GET /api/assessment-results returns all assessment results', async () => {
    const { result } = await createTemporaryResultContext('GET All');

    const response = await request(app).get('/api/assessment-results').expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.some((item: { id: string }) => item.id === result.id)).toBe(true);
  });

  it('POST /api/assessment-results creates an assessment result', async () => {
    const student = await createTemporaryStudent('POST Create');
    const assessment = await createTemporaryAssessment('POST Create');
    const payload = {
      studentId: student.id,
      assessmentId: assessment.id,
      score: 8.5,
      maxScore: 10,
      answers: { questionOne: 'A', questionTwo: 'C' },
      completedAt: '2026-09-19T11:00:00.000Z',
    };

    const response = await request(app)
      .post('/api/assessment-results')
      .send(payload)
      .expect(201);

    createdResultIds.push(response.body.data.id);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      studentId: payload.studentId,
      assessmentId: payload.assessmentId,
      score: '8.5',
      maxScore: '10',
      answers: payload.answers,
    });
  });

  it('GET /api/assessment-results/:id returns an assessment result by id', async () => {
    const { student, assessment, result } = await createTemporaryResultContext('GET By ID');

    const response = await request(app)
      .get(`/api/assessment-results/${result.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: result.id,
      studentId: student.id,
      assessmentId: assessment.id,
      score: '7.5',
      maxScore: '10',
    });
  });

  it('PUT /api/assessment-results/:id updates an assessment result', async () => {
    const { result } = await createTemporaryResultContext('PUT Update');
    const updatePayload = {
      score: 9,
      maxScore: 10,
      answers: { updated: true },
      completedAt: '2026-09-19T12:00:00.000Z',
    };

    const response = await request(app)
      .put(`/api/assessment-results/${result.id}`)
      .send(updatePayload)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: result.id,
      score: '9',
      maxScore: '10',
      answers: updatePayload.answers,
    });
  });

  it('DELETE /api/assessment-results/:id deletes an assessment result', async () => {
    const { result, student, assessment } = await createTemporaryResultContext('DELETE');

    const response = await request(app)
      .delete(`/api/assessment-results/${result.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: result.id,
      studentId: student.id,
      assessmentId: assessment.id,
    });

    const removed = await prisma.assessmentResult.findUnique({
      where: { id: result.id },
    });

    expect(removed).toBeNull();

    const resultIndex = createdResultIds.indexOf(result.id);
    if (resultIndex !== -1) {
      createdResultIds.splice(resultIndex, 1);
    }
  });

  it('GET /api/assessment-results/:id rejects an invalid UUID', async () => {
    const response = await request(app)
      .get('/api/assessment-results/not-a-valid-uuid')
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment result ID must be a valid UUID.');
  });

  it('POST /api/assessment-results returns 404 for a missing Student', async () => {
    const assessment = await createTemporaryAssessment('Missing Student');
    const missingStudentId = '11111111-1111-4111-8111-111111111111';

    const response = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId: missingStudentId,
        assessmentId: assessment.id,
        score: 5,
        maxScore: 10,
        completedAt: '2026-09-19T10:00:00.000Z',
      })
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Student not found.');
  });

  it('POST /api/assessment-results returns 404 for a missing Assessment', async () => {
    const student = await createTemporaryStudent('Missing Assessment');
    const missingAssessmentId = '22222222-2222-4222-8222-222222222222';

    const response = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId: student.id,
        assessmentId: missingAssessmentId,
        score: 5,
        maxScore: 10,
        completedAt: '2026-09-19T10:00:00.000Z',
      })
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment not found.');
  });

  it('POST /api/assessment-results rejects missing required fields', async () => {
    const response = await request(app)
      .post('/api/assessment-results')
      .send({})
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Student ID must be a valid UUID.');
  });

  it('POST /api/assessment-results rejects invalid score and maxScore values', async () => {
    const student = await createTemporaryStudent('Invalid Score');
    const assessment = await createTemporaryAssessment('Invalid Score');

    const invalidScoreResponse = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId: student.id,
        assessmentId: assessment.id,
        score: -1,
        maxScore: 10,
        completedAt: '2026-09-19T10:00:00.000Z',
      })
      .expect(400);

    expect(invalidScoreResponse.body.message).toBe('Score must be a non-negative number.');

    const invalidMaxScoreResponse = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId: student.id,
        assessmentId: assessment.id,
        score: 1,
        maxScore: -1,
        completedAt: '2026-09-19T10:00:00.000Z',
      })
      .expect(400);

    expect(invalidMaxScoreResponse.body.message).toBe('Max score must be a non-negative number.');
  });

  it('POST /api/assessment-results rejects a score greater than maxScore', async () => {
    const student = await createTemporaryStudent('Score Greater Than Max');
    const assessment = await createTemporaryAssessment('Score Greater Than Max');

    const response = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId: student.id,
        assessmentId: assessment.id,
        score: 11,
        maxScore: 10,
        completedAt: '2026-09-19T10:00:00.000Z',
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Score must not exceed max score.');
  });

  it('POST /api/assessment-results rejects an invalid completedAt date', async () => {
    const student = await createTemporaryStudent('Invalid Date');
    const assessment = await createTemporaryAssessment('Invalid Date');

    const response = await request(app)
      .post('/api/assessment-results')
      .send({
        studentId: student.id,
        assessmentId: assessment.id,
        score: 5,
        maxScore: 10,
        completedAt: 'not-a-date',
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Completed at must be a valid date.');
  });

  it('POST /api/assessment-results rejects malformed answers JSON', async () => {
    const response = await request(app)
      .post('/api/assessment-results')
      .set('Content-Type', 'application/json')
      .send('{"answers":')
      .expect(500);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Internal server error');
  });

  it('GET /api/assessment-results/:id returns 404 for a missing result', async () => {
    const missingResultId = '33333333-3333-4333-8333-333333333333';

    const response = await request(app)
      .get(`/api/assessment-results/${missingResultId}`)
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment result not found.');
  });

  it('PUT /api/assessment-results/:id returns 404 for a missing result', async () => {
    const missingResultId = '44444444-4444-4444-8444-444444444444';

    const response = await request(app)
      .put(`/api/assessment-results/${missingResultId}`)
      .send({ score: 5, maxScore: 10 })
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment result not found.');
  });

  it('DELETE /api/assessment-results/:id returns 404 for a missing result', async () => {
    const missingResultId = '55555555-5555-4555-8555-555555555555';

    const response = await request(app)
      .delete(`/api/assessment-results/${missingResultId}`)
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment result not found.');
  });
});
