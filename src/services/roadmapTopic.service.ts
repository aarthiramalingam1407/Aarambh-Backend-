import { Prisma, RoadmapTopic } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateRoadmapTopicInput = {
  roadmapId: string;
  title: string;
  description?: string | null;
  position: number;
  estimatedMinutes?: number | null;
};

export type UpdateRoadmapTopicInput = Partial<CreateRoadmapTopicInput> & {
  roadmapId?: string;
  title?: string;
  description?: string | null;
  position?: number;
  estimatedMinutes?: number | null;
};

const normalizeOptionalString = (value?: string | null): string | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
};

const validateRoadmapId = (roadmapId: string): string => {
  if (typeof roadmapId !== 'string' || !roadmapId.trim()) {
    throw new Error('Roadmap ID is required');
  }

  return roadmapId.trim();
};

const validatePositiveInteger = (value: number, fieldName: string): number => {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${fieldName} must be a positive integer`);
  }

  return value;
};

const validateRoadmapReference = async (roadmapId: string): Promise<void> => {
  const roadmap = await prisma.roadmap.findUnique({
    where: { id: roadmapId },
  });

  if (!roadmap) {
    throw new Error('Roadmap not found');
  }
};

const handlePrismaError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new Error('A roadmap topic with this position already exists for the roadmap');
    }

    if (error.code === 'P2025') {
      throw new Error('Roadmap topic not found');
    }
  }

  throw error;
};

export const getAllRoadmapTopics = async (): Promise<RoadmapTopic[]> => {
  return prisma.roadmapTopic.findMany();
};

export const getRoadmapTopicById = async (id: string): Promise<RoadmapTopic | null> => {
  return prisma.roadmapTopic.findUnique({
    where: { id },
  });
};

export const createRoadmapTopic = async (data: CreateRoadmapTopicInput): Promise<RoadmapTopic> => {
  const roadmapId = validateRoadmapId(data.roadmapId);
  const title = data.title.trim();
  const position = validatePositiveInteger(data.position, 'Position');
  const estimatedMinutes =
    data.estimatedMinutes === undefined || data.estimatedMinutes === null
      ? null
      : validatePositiveInteger(data.estimatedMinutes, 'Estimated minutes');

  if (!title) {
    throw new Error('Roadmap topic title is required');
  }

  await validateRoadmapReference(roadmapId);

  try {
    return await prisma.roadmapTopic.create({
      data: {
        roadmapId,
        title,
        description: normalizeOptionalString(data.description),
        position,
        estimatedMinutes,
      },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const updateRoadmapTopic = async (
  id: string,
  data: UpdateRoadmapTopicInput,
): Promise<RoadmapTopic> => {
  const updateData: Partial<RoadmapTopic> = {};

  if (data.roadmapId !== undefined) {
    updateData.roadmapId = validateRoadmapId(data.roadmapId);
  }

  if (data.title !== undefined) {
    const title = data.title.trim();

    if (!title) {
      throw new Error('Roadmap topic title is required');
    }

    updateData.title = title;
  }

  if (data.description !== undefined) {
    updateData.description = data.description === null ? null : data.description.trim();
  }

  if (data.position !== undefined) {
    updateData.position = validatePositiveInteger(data.position, 'Position');
  }

  if (data.estimatedMinutes !== undefined) {
    updateData.estimatedMinutes =
      data.estimatedMinutes === null
        ? null
        : validatePositiveInteger(data.estimatedMinutes, 'Estimated minutes');
  }

  const currentRoadmapTopic = await prisma.roadmapTopic.findUnique({
    where: { id },
  });

  if (!currentRoadmapTopic) {
    throw new Error('Roadmap topic not found');
  }

  await validateRoadmapReference(updateData.roadmapId ?? currentRoadmapTopic.roadmapId);

  try {
    return await prisma.roadmapTopic.update({
      where: { id },
      data: updateData,
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const deleteRoadmapTopicById = async (id: string): Promise<RoadmapTopic> => {
  try {
    return await prisma.roadmapTopic.delete({
      where: { id },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export default {
  getAllRoadmapTopics,
  getRoadmapTopicById,
  createRoadmapTopic,
  updateRoadmapTopic,
  deleteRoadmapTopicById,
};
