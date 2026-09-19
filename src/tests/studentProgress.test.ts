import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import app from '../app';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database';

describe('Student Progress API', () => {
  const createdStudentIds: string[] = [];
  const createdRoadmapIds: string[] = [];
  const createdRoadmapTopicIds: string[] = [];
  const createdProgressIds: string[] = [];
  let testSequence = 0;

  const createTemporaryStudent = async (label: string) => {
    testSequence += 1;

    const student = await prisma.student.create({
      data: {
        name: `Student Progress Test Student ${label} ${testSequence}`,
        email: `student-progress-test-${Date.now()}-${testSequence}@example.com`,
      },
    });

    createdStudentIds.push(student.id);
    return student;
  };

  const createTemporaryRoadmapTopic = async (studentId: string, label: string) => {
    testSequence += 1;

    const roadmap = await prisma.roadmap.create({
      data: {
        studentId,
        title: `Student Progress Test Roadmap ${label} ${testSequence}`,
        description: 'Temporary roadmap created for student progress API tests.',
        status: 'DRAFT',
      },
    });

    createdRoadmapIds.push(roadmap.id);

    const roadmapTopic = await prisma.roadmapTopic.create({
      data: {
        roadmapId: roadmap.id,
        title: `Student Progress Test Topic ${label} ${testSequence}`,
        description: 'Temporary roadmap topic created for student progress API tests.',
        position: 1,
        estimatedMinutes: 30,
      },
    });

    createdRoadmapTopicIds.push(roadmapTopic.id);
    return roadmapTopic;
  };

  const createTemporaryProgress = async (studentId: string, roadmapTopicId: string) => {
    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId,
        roadmapTopicId,
        status: 'IN_PROGRESS',
        progressPercent: 25,
        startedAt: '2026-09-19T10:00:00.000Z',
        completedAt: null,
      })
      .expect(201);

    createdProgressIds.push(response.body.data.id);
    return response.body.data;
  };

  const createTemporaryProgressContext = async (label: string) => {
    const student = await createTemporaryStudent(label);
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, label);
    const progress = await createTemporaryProgress(student.id, roadmapTopic.id);

    return { student, roadmapTopic, progress };
  };

  beforeAll(async () => {
    await connectDatabase();
  });

  afterEach(async () => {
    if (createdProgressIds.length > 0) {
      await prisma.studentProgress.deleteMany({
        where: { id: { in: createdProgressIds } },
      });

      createdProgressIds.length = 0;
    }

    if (createdRoadmapTopicIds.length > 0) {
      await prisma.roadmapTopic.deleteMany({
        where: { id: { in: createdRoadmapTopicIds } },
      });

      createdRoadmapTopicIds.length = 0;
    }

    if (createdRoadmapIds.length > 0) {
      await prisma.roadmap.deleteMany({
        where: { id: { in: createdRoadmapIds } },
      });

      createdRoadmapIds.length = 0;
    }

    if (createdStudentIds.length > 0) {
      await prisma.student.deleteMany({
        where: { id: { in: createdStudentIds } },
      });

      createdStudentIds.length = 0;
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await disconnectDatabase();
  });

  it('GET /api/student-progress returns all StudentProgress records', async () => {
    const { progress } = await createTemporaryProgressContext('GET All');

    const response = await request(app).get('/api/student-progress').expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.some((item: { id: string }) => item.id === progress.id)).toBe(true);
  });

  it('GET /api/student-progress/:id returns StudentProgress by id', async () => {
    const { student, roadmapTopic, progress } = await createTemporaryProgressContext('GET By ID');

    const response = await request(app)
      .get(`/api/student-progress/${progress.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: progress.id,
      studentId: student.id,
      roadmapTopicId: roadmapTopic.id,
      status: 'IN_PROGRESS',
      progressPercent: 25,
    });
  });

  it('POST /api/student-progress creates StudentProgress', async () => {
    const student = await createTemporaryStudent('POST Create');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'POST Create');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        status: 'COMPLETED',
        progressPercent: 100,
        startedAt: '2026-09-19T11:00:00.000Z',
        completedAt: '2026-09-19T12:00:00.000Z',
      })
      .expect(201);

    createdProgressIds.push(response.body.data.id);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      studentId: student.id,
      roadmapTopicId: roadmapTopic.id,
      status: 'COMPLETED',
      progressPercent: 100,
    });
  });

  it('PUT /api/student-progress/:id updates StudentProgress', async () => {
    const { progress } = await createTemporaryProgressContext('PUT Update');

    const response = await request(app)
      .put(`/api/student-progress/${progress.id}`)
      .send({
        status: 'COMPLETED',
        progressPercent: 100,
        completedAt: '2026-09-19T13:00:00.000Z',
      })
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: progress.id,
      status: 'COMPLETED',
      progressPercent: 100,
    });
  });

  it('DELETE /api/student-progress/:id deletes StudentProgress', async () => {
    const { progress, student, roadmapTopic } = await createTemporaryProgressContext('DELETE');

    const response = await request(app)
      .delete(`/api/student-progress/${progress.id}`)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data).toMatchObject({
      id: progress.id,
      studentId: student.id,
      roadmapTopicId: roadmapTopic.id,
    });

    const removed = await prisma.studentProgress.findUnique({
      where: { id: progress.id },
    });

    expect(removed).toBeNull();

    const progressIndex = createdProgressIds.indexOf(progress.id);
    if (progressIndex !== -1) {
      createdProgressIds.splice(progressIndex, 1);
    }
  });

  it('POST /api/student-progress rejects an invalid studentId', async () => {
    const student = await createTemporaryStudent('Invalid Student ID');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Invalid Student ID');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: 'not-a-valid-uuid',
        roadmapTopicId: roadmapTopic.id,
        progressPercent: 10,
      })
      .expect(400);

    expect(response.body.message).toBe('Student ID must be a valid UUID.');
  });

  it('POST /api/student-progress rejects an invalid roadmapTopicId', async () => {
    const student = await createTemporaryStudent('Invalid Topic ID');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: 'not-a-valid-uuid',
        progressPercent: 10,
      })
      .expect(400);

    expect(response.body.message).toBe('Roadmap topic ID must be a valid UUID.');
  });

  it('POST /api/student-progress returns 404 for a non-existent Student', async () => {
    const student = await createTemporaryStudent('Missing Student Context');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Missing Student Context');
    const missingStudentId = '11111111-1111-4111-8111-111111111111';

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: missingStudentId,
        roadmapTopicId: roadmapTopic.id,
        progressPercent: 10,
      })
      .expect(404);

    expect(response.body.message).toBe('Student not found.');
  });

  it('POST /api/student-progress returns 404 for a non-existent RoadmapTopic', async () => {
    const student = await createTemporaryStudent('Missing Topic');
    const missingRoadmapTopicId = '22222222-2222-4222-8222-222222222222';

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: missingRoadmapTopicId,
        progressPercent: 10,
      })
      .expect(404);

    expect(response.body.message).toBe('Roadmap topic not found.');
  });

  it('GET /api/student-progress/:id rejects an invalid UUID', async () => {
    const response = await request(app)
      .get('/api/student-progress/not-a-valid-uuid')
      .expect(400);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe('Student progress ID must be a valid UUID.');
  });

  it('POST /api/student-progress rejects an invalid status', async () => {
    const student = await createTemporaryStudent('Invalid Status');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Invalid Status');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        status: 'INVALID_STATUS',
        progressPercent: 10,
      })
      .expect(400);

    expect(response.body.message).toBe('Status must be a valid ProgressStatus.');
  });

  it('POST /api/student-progress rejects progressPercent below 0', async () => {
    const student = await createTemporaryStudent('Progress Below Zero');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Progress Below Zero');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        progressPercent: -1,
      })
      .expect(400);

    expect(response.body.message).toBe('Progress percent must be an integer from 0 to 100.');
  });

  it('POST /api/student-progress rejects progressPercent above 100', async () => {
    const student = await createTemporaryStudent('Progress Above One Hundred');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Progress Above One Hundred');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        progressPercent: 101,
      })
      .expect(400);

    expect(response.body.message).toBe('Progress percent must be an integer from 0 to 100.');
  });

  it('POST /api/student-progress rejects an invalid progressPercent type', async () => {
    const student = await createTemporaryStudent('Invalid Progress Type');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Invalid Progress Type');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        progressPercent: '50',
      })
      .expect(400);

    expect(response.body.message).toBe('Progress percent must be an integer from 0 to 100.');
  });

  it('POST /api/student-progress rejects invalid startedAt and completedAt dates', async () => {
    const student = await createTemporaryStudent('Invalid Dates');
    const roadmapTopic = await createTemporaryRoadmapTopic(student.id, 'Invalid Dates');

    const invalidStartedAtResponse = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        startedAt: 'not-a-date',
      })
      .expect(400);

    expect(invalidStartedAtResponse.body.message).toBe('Started at must be a valid date when provided.');

    const invalidCompletedAtResponse = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        completedAt: 'not-a-date',
      })
      .expect(400);

    expect(invalidCompletedAtResponse.body.message).toBe('Completed at must be a valid date when provided.');
  });

  it('POST /api/student-progress returns 409 for a duplicate student and roadmap topic pair', async () => {
    const { student, roadmapTopic } = await createTemporaryProgressContext('Duplicate Pair');

    const response = await request(app)
      .post('/api/student-progress')
      .send({
        studentId: student.id,
        roadmapTopicId: roadmapTopic.id,
        progressPercent: 50,
      })
      .expect(409);

    expect(response.body.status).toBe('error');
    expect(response.body.message).toBe(
      'Student progress already exists for this student and roadmap topic.',
    );
  });

  it('GET /api/student-progress/:id returns 404 for missing StudentProgress', async () => {
    const missingProgressId = '33333333-3333-4333-8333-333333333333';

    const response = await request(app)
      .get(`/api/student-progress/${missingProgressId}`)
      .expect(404);

    expect(response.body.message).toBe('Student progress not found.');
  });

  it('PUT /api/student-progress/:id returns 404 for missing StudentProgress', async () => {
    const missingProgressId = '44444444-4444-4444-8444-444444444444';

    const response = await request(app)
      .put(`/api/student-progress/${missingProgressId}`)
      .send({ progressPercent: 50 })
      .expect(404);

    expect(response.body.message).toBe('Student progress not found.');
  });

  it('DELETE /api/student-progress/:id returns 404 for missing StudentProgress', async () => {
    const missingProgressId = '55555555-5555-4555-8555-555555555555';

    const response = await request(app)
      .delete(`/api/student-progress/${missingProgressId}`)
      .expect(404);

    expect(response.body.message).toBe('Student progress not found.');
  });
});
