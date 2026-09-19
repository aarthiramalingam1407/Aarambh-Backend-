import { Prisma, ProgressStatus, StudentProgress } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateStudentProgressInput = {
  studentId: string;
  roadmapTopicId: string;
  status?: ProgressStatus;
  progressPercent?: number;
  startedAt?: Date | string | null;
  completedAt?: Date | string | null;
};

export type UpdateStudentProgressInput = Partial<CreateStudentProgressInput> & {
  studentId?: string;
  roadmapTopicId?: string;
  status?: ProgressStatus;
  progressPercent?: number;
  startedAt?: Date | string | null;
  completedAt?: Date | string | null;
};

const validateId = (value: string, fieldName: string): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${fieldName} is required`);
  }

  return value.trim();
};

const validateStatus = (status: ProgressStatus): ProgressStatus => {
  if (!Object.values(ProgressStatus).includes(status)) {
    throw new Error('Status must be a valid ProgressStatus');
  }

  return status;
};

const validateProgressPercent = (progressPercent: number): number => {
  if (!Number.isInteger(progressPercent) || progressPercent < 0 || progressPercent > 100) {
    throw new Error('Progress percent must be an integer from 0 to 100');
  }

  return progressPercent;
};

const validateDate = (value: Date | string, fieldName: string): Date => {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`${fieldName} must be a valid date`);
  }

  return date;
};

const validateReferences = async (studentId: string, roadmapTopicId: string): Promise<void> => {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
  });

  if (!student) {
    throw new Error('Student not found');
  }

  const roadmapTopic = await prisma.roadmapTopic.findUnique({
    where: { id: roadmapTopicId },
  });

  if (!roadmapTopic) {
    throw new Error('Roadmap topic not found');
  }
};

const handlePrismaError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new Error('Student progress already exists for this student and roadmap topic');
    }

    if (error.code === 'P2025') {
      throw new Error('Student progress not found');
    }

    if (error.code === 'P2003') {
      throw new Error('Student or roadmap topic not found');
    }
  }

  throw error;
};

export const getAllStudentProgress = async (): Promise<StudentProgress[]> => {
  return prisma.studentProgress.findMany();
};

export const getStudentProgressById = async (id: string): Promise<StudentProgress | null> => {
  return prisma.studentProgress.findUnique({
    where: { id },
  });
};

export const createStudentProgress = async (
  data: CreateStudentProgressInput,
): Promise<StudentProgress> => {
  const studentId = validateId(data.studentId, 'Student ID');
  const roadmapTopicId = validateId(data.roadmapTopicId, 'Roadmap topic ID');
  const status = data.status === undefined ? undefined : validateStatus(data.status);
  const progressPercent =
    data.progressPercent === undefined ? undefined : validateProgressPercent(data.progressPercent);
  const startedAt =
    data.startedAt === undefined || data.startedAt === null
      ? data.startedAt
      : validateDate(data.startedAt, 'Started at');
  const completedAt =
    data.completedAt === undefined || data.completedAt === null
      ? data.completedAt
      : validateDate(data.completedAt, 'Completed at');

  await validateReferences(studentId, roadmapTopicId);

  try {
    return await prisma.studentProgress.create({
      data: {
        studentId,
        roadmapTopicId,
        status,
        progressPercent,
        startedAt,
        completedAt,
      },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const updateStudentProgress = async (
  id: string,
  data: UpdateStudentProgressInput,
): Promise<StudentProgress> => {
  const currentProgress = await prisma.studentProgress.findUnique({
    where: { id },
  });

  if (!currentProgress) {
    throw new Error('Student progress not found');
  }

  const studentId = data.studentId === undefined
    ? currentProgress.studentId
    : validateId(data.studentId, 'Student ID');
  const roadmapTopicId = data.roadmapTopicId === undefined
    ? currentProgress.roadmapTopicId
    : validateId(data.roadmapTopicId, 'Roadmap topic ID');

  await validateReferences(studentId, roadmapTopicId);

  const updateData: Prisma.StudentProgressUpdateInput = {};

  if (data.studentId !== undefined) {
    updateData.student = { connect: { id: studentId } };
  }

  if (data.roadmapTopicId !== undefined) {
    updateData.roadmapTopic = { connect: { id: roadmapTopicId } };
  }

  if (data.status !== undefined) {
    updateData.status = validateStatus(data.status);
  }

  if (data.progressPercent !== undefined) {
    updateData.progressPercent = validateProgressPercent(data.progressPercent);
  }

  if (data.startedAt !== undefined) {
    updateData.startedAt =
      data.startedAt === null ? null : validateDate(data.startedAt, 'Started at');
  }

  if (data.completedAt !== undefined) {
    updateData.completedAt =
      data.completedAt === null ? null : validateDate(data.completedAt, 'Completed at');
  }

  try {
    return await prisma.studentProgress.update({
      where: { id },
      data: updateData,
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const deleteStudentProgressById = async (id: string): Promise<StudentProgress> => {
  try {
    return await prisma.studentProgress.delete({
      where: { id },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export default {
  getAllStudentProgress,
  getStudentProgressById,
  createStudentProgress,
  updateStudentProgress,
  deleteStudentProgressById,
};
