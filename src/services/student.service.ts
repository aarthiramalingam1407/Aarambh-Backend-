import { Student } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateStudentInput = {
  name: string;
  email?: string | null;
  gradeLevel?: string | null;
  educationLevel?: string | null;
};

export type UpdateStudentInput = Partial<CreateStudentInput> & {
  name?: string;
  email?: string | null;
  gradeLevel?: string | null;
  educationLevel?: string | null;
};

const normalizeOptionalString = (value?: string | null): string | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : null;
};

export const getAllStudents = async (): Promise<Student[]> => {
  return prisma.student.findMany();
};

export const getStudentById = async (id: string): Promise<Student | null> => {
  return prisma.student.findUnique({
    where: { id },
  });
};

export const createStudent = async (data: CreateStudentInput): Promise<Student> => {
  const name = data.name.trim();

  if (!name) {
    throw new Error('Student name is required');
  }

  return prisma.student.create({
    data: {
      name,
      email: normalizeOptionalString(data.email),
      gradeLevel: normalizeOptionalString(data.gradeLevel),
      educationLevel: normalizeOptionalString(data.educationLevel),
    },
  });
};

export const updateStudent = async (id: string, data: UpdateStudentInput): Promise<Student> => {
  const updateData: Partial<Student> = {};

  if (data.name !== undefined) {
    const trimmedName = data.name.trim();

    if (!trimmedName) {
      throw new Error('Student name is required');
    }

    updateData.name = trimmedName;
  }

  if (data.email !== undefined) {
    updateData.email = data.email === null ? null : data.email.trim();
  }

  if (data.gradeLevel !== undefined) {
    updateData.gradeLevel = data.gradeLevel === null ? null : data.gradeLevel.trim();
  }

  if (data.educationLevel !== undefined) {
    updateData.educationLevel =
      data.educationLevel === null ? null : data.educationLevel.trim();
  }

  return prisma.student.update({
    where: { id },
    data: {
      ...updateData,
    },
  });
};

export const deleteStudentById = async (id: string): Promise<Student> => {
  return prisma.student.delete({
    where: { id },
  });
};

export default {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudentById,
};
