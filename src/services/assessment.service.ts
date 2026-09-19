import { Assessment, Prisma } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateAssessmentInput = {
  title: string;
  description?: string | null;
};

export type UpdateAssessmentInput = Partial<CreateAssessmentInput> & {
  title?: string;
  description?: string | null;
};

const normalizeOptionalString = (value?: string | null): string | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
};

export const getAllAssessments = async (): Promise<Assessment[]> => {
  return prisma.assessment.findMany();
};

export const getAssessmentById = async (id: string): Promise<Assessment | null> => {
  return prisma.assessment.findUnique({
    where: { id },
  });
};

export const createAssessment = async (data: CreateAssessmentInput): Promise<Assessment> => {
  const title = data.title.trim();

  if (!title) {
    throw new Error('Assessment title is required');
  }

  return prisma.assessment.create({
    data: {
      title,
      description: normalizeOptionalString(data.description),
    },
  });
};

export const updateAssessment = async (id: string, data: UpdateAssessmentInput): Promise<Assessment> => {
  const currentAssessment = await prisma.assessment.findUnique({
    where: { id },
  });

  if (!currentAssessment) {
    throw new Error('Assessment not found');
  }

  const updateData: Partial<Assessment> = {};

  if (data.title !== undefined) {
    const title = data.title.trim();

    if (!title) {
      throw new Error('Assessment title is required');
    }

    updateData.title = title;
  }

  if (data.description !== undefined) {
    updateData.description =
      data.description === null ? null : normalizeOptionalString(data.description) ?? null;
  }

  try {
    return await prisma.assessment.update({
      where: { id },
      data: updateData,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new Error('Assessment not found');
    }

    throw error;
  }
};

export const deleteAssessmentById = async (id: string): Promise<Assessment> => {
  try {
    return await prisma.assessment.delete({
      where: { id },
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new Error('Assessment not found');
    }

    throw error;
  }
};

export default {
  getAllAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  deleteAssessmentById,
};
