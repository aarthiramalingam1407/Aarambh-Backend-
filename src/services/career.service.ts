import { Career } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateCareerInput = {
  slug: string;
  title: string;
  description?: string | null;
};

export type UpdateCareerInput = Partial<CreateCareerInput> & {
  slug?: string;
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

export const getAllCareers = async (): Promise<Career[]> => {
  return prisma.career.findMany();
};

export const getCareerById = async (id: string): Promise<Career | null> => {
  return prisma.career.findUnique({
    where: { id },
  });
};

export const createCareer = async (data: CreateCareerInput): Promise<Career> => {
  const slug = data.slug.trim();
  const title = data.title.trim();

  if (!slug) {
    throw new Error('Career slug is required');
  }

  if (!title) {
    throw new Error('Career title is required');
  }

  return prisma.career.create({
    data: {
      slug,
      title,
      description: normalizeOptionalString(data.description),
    },
  });
};

export const updateCareer = async (id: string, data: UpdateCareerInput): Promise<Career> => {
  const updateData: Partial<Career> = {};

  if (data.slug !== undefined) {
    const trimmedSlug = data.slug.trim();

    if (!trimmedSlug) {
      throw new Error('Career slug is required');
    }

    updateData.slug = trimmedSlug;
  }

  if (data.title !== undefined) {
    const trimmedTitle = data.title.trim();

    if (!trimmedTitle) {
      throw new Error('Career title is required');
    }

    updateData.title = trimmedTitle;
  }

  if (data.description !== undefined) {
    updateData.description = data.description === null ? null : data.description.trim();
  }

  return prisma.career.update({
    where: { id },
    data: updateData,
  });
};

export const deleteCareerById = async (id: string): Promise<Career> => {
  return prisma.career.delete({
    where: { id },
  });
};

export default {
  getAllCareers,
  getCareerById,
  createCareer,
  updateCareer,
  deleteCareerById,
};
