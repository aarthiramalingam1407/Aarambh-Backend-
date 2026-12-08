import { Roadmap, RoadmapStatus } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateRoadmapInput = {
  studentId: string;
  careerId?: string | null;
  title: string;
  description?: string | null;
  status?: RoadmapStatus;
};

export type UpdateRoadmapInput = Partial<CreateRoadmapInput> & {
  studentId?: string;
  careerId?: string | null;
  title?: string;
  description?: string | null;
  status?: RoadmapStatus;
};

const normalizeOptionalString = (value?: string | null): string | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
};

const validateReferences = async (studentId: string, careerId?: string | null): Promise<void> => {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
  });

  if (!student) {
    throw new Error('Student not found');
  }

  if (careerId !== undefined && careerId !== null) {
    const career = await prisma.career.findUnique({
      where: { id: careerId },
    });

    if (!career) {
      throw new Error('Career not found');
    }
  }
};

export const getAllRoadmaps = async (): Promise<Roadmap[]> => {
  return prisma.roadmap.findMany();
};

export const getRoadmapById = async (id: string): Promise<Roadmap | null> => {
  return prisma.roadmap.findUnique({
    where: { id },
    include: {
      career: true,
      topics: true,
    },
  });
};

export const createRoadmap = async (data: CreateRoadmapInput): Promise<Roadmap> => {
  const studentId = data.studentId.trim();
  const title = data.title.trim();

  if (!studentId) {
    throw new Error('Student ID is required');
  }

  if (!title) {
    throw new Error('Roadmap title is required');
  }

  const careerId = data.careerId === undefined || data.careerId === null ? null : data.careerId.trim();

  await validateReferences(studentId, careerId);

  return prisma.roadmap.create({
    data: {
      studentId,
      careerId,
      title,
      description: normalizeOptionalString(data.description),
      status: data.status,
    },
  });
};

export const updateRoadmap = async (id: string, data: UpdateRoadmapInput): Promise<Roadmap> => {
  const updateData: Partial<Roadmap> = {};

  if (data.studentId !== undefined) {
    const studentId = data.studentId.trim();

    if (!studentId) {
      throw new Error('Student ID is required');
    }

    updateData.studentId = studentId;
  }

  if (data.careerId !== undefined) {
    updateData.careerId = data.careerId === null ? null : data.careerId.trim();
  }

  if (data.title !== undefined) {
    const title = data.title.trim();

    if (!title) {
      throw new Error('Roadmap title is required');
    }

    updateData.title = title;
  }

  if (data.description !== undefined) {
    updateData.description = data.description === null ? null : data.description.trim();
  }

  if (data.status !== undefined) {
    updateData.status = data.status;
  }

  const currentRoadmap = await prisma.roadmap.findUnique({
    where: { id },
  });

  if (!currentRoadmap) {
    throw new Error('Roadmap not found');
  }

  await validateReferences(
    updateData.studentId ?? currentRoadmap.studentId,
    updateData.careerId === undefined ? currentRoadmap.careerId : updateData.careerId,
  );

  return prisma.roadmap.update({
    where: { id },
    data: updateData,
  });
};

export const deleteRoadmapById = async (id: string): Promise<Roadmap> => {
  return prisma.roadmap.delete({
    where: { id },
  });
};

export default {
  getAllRoadmaps,
  getRoadmapById,
  createRoadmap,
  updateRoadmap,
  deleteRoadmapById,
};