import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import app from '../app';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database';

describe('Assessment Question API', () => {
  const createdAssessmentIds: string[] = [];
  const createdQuestionIds: string[] = [];

  const createTemporaryAssessment = async (label: string) => {
    const assessment = await prisma.assessment.create({
      data: {
        title: `Assessment Question Test ${label} ${Date.now()}`,
        description: 'Temporary assessment created for assessment question API tests.',
      },
    });

    createdAssessmentIds.push(assessment.id);
    return assessment;
  };

  const createTemporaryQuestion = async (assessmentId: string, position = 0) => {
    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId,
        questionText: 'Temporary assessment question.',
        questionType: 'TEXT',
        options: { placeholder: true },
        position,
        points: 1,
      })
      .expect(201);

    createdQuestionIds.push(response.body.data.id);
    return response.body.data;
  };

  beforeAll(async () => {
    await connectDatabase();
  });

  afterEach(async () => {
    if (createdQuestionIds.length > 0) {
      await prisma.assessmentQuestion.deleteMany({
        where: {
          id: {
            in: createdQuestionIds,
          },
        },
      });

      createdQuestionIds.length = 0;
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
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await disconnectDatabase();
  });

  it('GET /api/assessment-questions returns all assessment questions', async () => {
    const assessment = await createTemporaryAssessment('GET All');
    const question = await createTemporaryQuestion(assessment.id);

    const response = await request(app).get('/api/assessment-questions').expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.some((item: { id: string }) => item.id === question.id)).toBe(true);
  });

  it('POST /api/assessment-questions creates an assessment question', async () => {
    const assessment = await createTemporaryAssessment('POST Create');
    const payload = {
      assessmentId: assessment.id,
      questionText: 'What is your preferred learning style?',
      questionType: 'SINGLE_CHOICE',
      options: ['Visual', 'Auditory', 'Reading'],
      position: 1,
      points: 2,
    };

    const response = await request(app)
      .post('/api/assessment-questions')
      .send(payload)
      .expect(201);

    createdQuestionIds.push(response.body.data.id);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject(payload);
  });

  it('GET /api/assessment-questions/:id returns an assessment question by id', async () => {
    const assessment = await createTemporaryAssessment('GET By ID');
    const question = await createTemporaryQuestion(assessment.id);

    const response = await request(app)
      .get(`/api/assessment-questions/${question.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: question.id,
      assessmentId: assessment.id,
      questionText: question.questionText,
      questionType: question.questionType,
      position: question.position,
      points: question.points,
    });
  });

  it('PUT /api/assessment-questions/:id updates an assessment question', async () => {
    const assessment = await createTemporaryAssessment('PUT Update');
    const question = await createTemporaryQuestion(assessment.id);
    const updatePayload = {
      questionText: 'Updated assessment question text.',
      questionType: 'RATING',
      options: { min: 1, max: 5 },
      position: 2,
      points: 3,
    };

    const response = await request(app)
      .put(`/api/assessment-questions/${question.id}`)
      .send(updatePayload)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: question.id,
      assessmentId: assessment.id,
      ...updatePayload,
    });
  });

  it('DELETE /api/assessment-questions/:id deletes an assessment question', async () => {
    const assessment = await createTemporaryAssessment('DELETE');
    const question = await createTemporaryQuestion(assessment.id);

    const response = await request(app)
      .delete(`/api/assessment-questions/${question.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: question.id,
      assessmentId: assessment.id,
    });

    const removed = await prisma.assessmentQuestion.findUnique({
      where: { id: question.id },
    });

    expect(removed).toBeNull();

    const questionIndex = createdQuestionIds.indexOf(question.id);
    if (questionIndex !== -1) {
      createdQuestionIds.splice(questionIndex, 1);
    }
  });

  it('GET /api/assessment-questions/:id rejects an invalid UUID', async () => {
    const response = await request(app)
      .get('/api/assessment-questions/not-a-valid-uuid')
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment question ID must be a valid UUID.');
  });

  it('POST /api/assessment-questions rejects an invalid assessment UUID', async () => {
    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: 'not-a-valid-uuid',
        questionText: 'Question with an invalid assessment ID.',
        questionType: 'TEXT',
        position: 0,
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment ID must be a valid UUID.');
  });

  it('POST /api/assessment-questions rejects missing question text', async () => {
    const assessment = await createTemporaryAssessment('Missing Question Text');

    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: assessment.id,
        questionType: 'TEXT',
        position: 0,
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment question text is required.');
  });

  it('POST /api/assessment-questions rejects an invalid question type', async () => {
    const assessment = await createTemporaryAssessment('Invalid Question Type');

    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: assessment.id,
        questionText: 'Question with an invalid type.',
        questionType: 'INVALID_TYPE',
        position: 0,
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Question type must be a valid QuestionType.');
  });

  it('POST /api/assessment-questions rejects an invalid position', async () => {
    const assessment = await createTemporaryAssessment('Invalid Position');

    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: assessment.id,
        questionText: 'Question with an invalid position.',
        questionType: 'TEXT',
        position: -1,
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Position must be a non-negative integer.');
  });

  it('POST /api/assessment-questions rejects invalid points', async () => {
    const assessment = await createTemporaryAssessment('Invalid Points');

    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: assessment.id,
        questionText: 'Question with invalid points.',
        questionType: 'TEXT',
        position: 0,
        points: -1,
      })
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Points must be a non-negative integer when provided.');
  });

  it('POST /api/assessment-questions returns 404 for a missing assessment', async () => {
    const missingAssessmentId = '11111111-1111-4111-8111-111111111111';

    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: missingAssessmentId,
        questionText: 'Question with a missing assessment.',
        questionType: 'TEXT',
        position: 0,
      })
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment not found.');
  });

  it('POST /api/assessment-questions returns 409 for a duplicate position within an assessment', async () => {
    const assessment = await createTemporaryAssessment('Duplicate Position');
    await createTemporaryQuestion(assessment.id, 0);

    const response = await request(app)
      .post('/api/assessment-questions')
      .send({
        assessmentId: assessment.id,
        questionText: 'Question with a duplicate position.',
        questionType: 'TEXT',
        position: 0,
      })
      .expect(409);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe(
      'An assessment question with this position already exists for the assessment.',
    );
  });

  it('GET /api/assessment-questions/:id returns 404 for a missing question', async () => {
    const missingQuestionId = '22222222-2222-4222-8222-222222222222';

    const response = await request(app)
      .get(`/api/assessment-questions/${missingQuestionId}`)
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment question not found.');
  });

  it('PUT /api/assessment-questions/:id returns 404 for a missing question', async () => {
    const missingQuestionId = '33333333-3333-4333-8333-333333333333';

    const response = await request(app)
      .put(`/api/assessment-questions/${missingQuestionId}`)
      .send({
        questionText: 'Updated missing question.',
      })
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment question not found.');
  });

  it('DELETE /api/assessment-questions/:id returns 404 for a missing question', async () => {
    const missingQuestionId = '44444444-4444-4444-8444-444444444444';

    const response = await request(app)
      .delete(`/api/assessment-questions/${missingQuestionId}`)
      .expect(404);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Assessment question not found.');
  });
});
