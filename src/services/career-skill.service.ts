import { CareerSkill, Prisma } from '@prisma/client';

import { prisma } from '../config/database';

export type CareerSkillWithSkill = Prisma.CareerSkillGetPayload<{
  include: { skill: true };
}>;

export const getCareerSkills = async (careerId: string): Promise<CareerSkillWithSkill[]> => {
  return prisma.careerSkill.findMany({
    where: { careerId },
    include: { skill: true },
  });
};

export const getCareerSkill = async (
  careerId: string,
  skillId: string,
): Promise<CareerSkillWithSkill | null> => {
  return prisma.careerSkill.findUnique({
    where: {
      careerId_skillId: {
        careerId,
        skillId,
      },
    },
    include: { skill: true },
  });
};

export const createCareerSkill = async (
  careerId: string,
  skillId: string,
  importance: number,
): Promise<CareerSkillWithSkill> => {
  return prisma.careerSkill.create({
    data: {
      careerId,
      skillId,
      importance,
    },
    include: { skill: true },
  });
};

export const updateCareerSkill = async (
  careerId: string,
  skillId: string,
  importance: number,
): Promise<CareerSkillWithSkill> => {
  return prisma.careerSkill.update({
    where: {
      careerId_skillId: {
        careerId,
        skillId,
      },
    },
    data: { importance },
    include: { skill: true },
  });
};

export const deleteCareerSkill = async (
  careerId: string,
  skillId: string,
): Promise<CareerSkill> => {
  return prisma.careerSkill.delete({
    where: {
      careerId_skillId: {
        careerId,
        skillId,
      },
    },
  });
};

export const isDuplicateCareerSkillError = (error: unknown): boolean => {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
};
