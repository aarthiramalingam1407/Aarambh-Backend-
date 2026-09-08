import { Skill } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateSkillInput = {
  name: string;
  slug: string;
  description?: string | null;
};

export type UpdateSkillInput = Partial<CreateSkillInput> & {
  name?: string;
  slug?: string;
  description?: string | null;
};

const normalizeOptionalString = (value?: string | null): string | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
};

export const getAllSkills = async (): Promise<Skill[]> => {
  return prisma.skill.findMany();
};

export const getSkillById = async (id: string): Promise<Skill | null> => {
  return prisma.skill.findUnique({
    where: { id },
  });
};

export const createSkill = async (data: CreateSkillInput): Promise<Skill> => {
  const name = data.name.trim();
  const slug = data.slug.trim();

  if (!name) {
    throw new Error('Skill name is required');
  }

  if (!slug) {
    throw new Error('Skill slug is required');
  }

  return prisma.skill.create({
    data: {
      name,
      slug,
      description: normalizeOptionalString(data.description),
    },
  });
};

export const updateSkill = async (id: string, data: UpdateSkillInput): Promise<Skill> => {
  const updateData: Partial<Skill> = {};

  if (data.name !== undefined) {
    const trimmedName = data.name.trim();

    if (!trimmedName) {
      throw new Error('Skill name is required');
    }

    updateData.name = trimmedName;
  }

  if (data.slug !== undefined) {
    const trimmedSlug = data.slug.trim();

    if (!trimmedSlug) {
      throw new Error('Skill slug is required');
    }

    updateData.slug = trimmedSlug;
  }

  if (data.description !== undefined) {
    updateData.description = data.description === null ? null : data.description.trim();
  }

  return prisma.skill.update({
    where: { id },
    data: updateData,
  });
};

export const deleteSkillById = async (id: string): Promise<Skill> => {
  return prisma.skill.delete({
    where: { id },
  });
};

export default {
  getAllSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkillById,
};
