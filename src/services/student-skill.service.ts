import { Prisma, StudentSkill } from '@prisma/client';

import { prisma } from '../config/database';

export type StudentSkillWithSkill = StudentSkill & {
  skill: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
};

export const getStudentSkills = async (studentId: string): Promise<StudentSkillWithSkill[]> => {
  return prisma.studentSkill.findMany({
    where: { studentId },
    include: { skill: true },
  });
};

export const getStudentSkill = async (
  studentId: string,
  skillId: string,
): Promise<StudentSkillWithSkill | null> => {
  return prisma.studentSkill.findUnique({
    where: {
      studentId_skillId: {
        studentId,
        skillId,
      },
    },
    include: { skill: true },
  });
};

export const createStudentSkill = async (
  studentId: string,
  skillId: string,
  proficiencyLevel: number,
): Promise<StudentSkillWithSkill> => {
  return prisma.studentSkill.create({
    data: {
      studentId,
      skillId,
      proficiencyLevel,
    },
    include: { skill: true },
  });
};

export const updateStudentSkill = async (
  studentId: string,
  skillId: string,
  proficiencyLevel: number,
): Promise<StudentSkillWithSkill> => {
  return prisma.studentSkill.update({
    where: {
      studentId_skillId: {
        studentId,
        skillId,
      },
    },
    data: { proficiencyLevel },
    include: { skill: true },
  });
};

export const deleteStudentSkill = async (
  studentId: string,
  skillId: string,
): Promise<StudentSkill> => {
  return prisma.studentSkill.delete({
    where: {
      studentId_skillId: {
        studentId,
        skillId,
      },
    },
  });
};

export const isDuplicateStudentSkillError = (error: unknown): boolean => {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
};
