import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

import {
  createStudent as createStudentService,
  deleteStudentById,
  getAllStudents,
  getStudentById,
  type CreateStudentInput,
  type UpdateStudentInput,
  updateStudent as updateStudentService,
} from '../services/student.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

export const getStudents = async (_req: Request, res: Response): Promise<void> => {
  try {
    const students = await getAllStudents();

    res.status(200).json({
      status: 'success',
      data: students,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch students';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const getStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    const id = Array.isArray(idParam) ? idParam[0] : idParam;

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Student ID must be a valid UUID.',
      });
      return;
    }

    const student = await getStudentById(id);

    if (!student) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: student,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch student';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateStudentInput>;
    const { name, email, gradeLevel, educationLevel } = body;

    if (!isNonEmptyString(name)) {
      res.status(400).json({
        status: 'error',
        message: 'Student name is required.',
      });
      return;
    }

    if (email !== undefined && email !== null && !isNonEmptyString(email)) {
      res.status(400).json({
        status: 'error',
        message: 'Student email must be a non-empty string when provided.',
      });
      return;
    }

    if (gradeLevel !== undefined && gradeLevel !== null && !isNonEmptyString(gradeLevel)) {
      res.status(400).json({
        status: 'error',
        message: 'Student grade level must be a non-empty string when provided.',
      });
      return;
    }

    if (educationLevel !== undefined && educationLevel !== null && !isNonEmptyString(educationLevel)) {
      res.status(400).json({
        status: 'error',
        message: 'Student education level must be a non-empty string when provided.',
      });
      return;
    }

    const student = await createStudentService({
      name: name.trim(),
      email: email === undefined || email === null ? null : email.trim(),
      gradeLevel: gradeLevel === undefined || gradeLevel === null ? null : gradeLevel.trim(),
      educationLevel:
        educationLevel === undefined || educationLevel === null ? null : educationLevel.trim(),
    });

    res.status(201).json({
      status: 'success',
      data: student,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        message: 'A student with this email already exists.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to create student';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    const id = Array.isArray(idParam) ? idParam[0] : idParam;

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Student ID must be a valid UUID.',
      });
      return;
    }

    const existingStudent = await getStudentById(id);

    if (!existingStudent) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found.',
      });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateStudentInput>;
    const { name, email, gradeLevel, educationLevel } = body;

    if (name !== undefined && !isNonEmptyString(name)) {
      res.status(400).json({
        status: 'error',
        message: 'Student name must be a non-empty string when provided.',
      });
      return;
    }

    if (email !== undefined && email !== null && !isNonEmptyString(email)) {
      res.status(400).json({
        status: 'error',
        message: 'Student email must be a non-empty string when provided.',
      });
      return;
    }

    if (gradeLevel !== undefined && gradeLevel !== null && !isNonEmptyString(gradeLevel)) {
      res.status(400).json({
        status: 'error',
        message: 'Student grade level must be a non-empty string when provided.',
      });
      return;
    }

    if (educationLevel !== undefined && educationLevel !== null && !isNonEmptyString(educationLevel)) {
      res.status(400).json({
        status: 'error',
        message: 'Student education level must be a non-empty string when provided.',
      });
      return;
    }

    const student = await updateStudentService(id, {
      name: name?.trim(),
      email: email === undefined ? undefined : email === null ? null : email.trim(),
      gradeLevel:
        gradeLevel === undefined ? undefined : gradeLevel === null ? null : gradeLevel.trim(),
      educationLevel:
        educationLevel === undefined
          ? undefined
          : educationLevel === null
            ? null
            : educationLevel.trim(),
    });

    res.status(200).json({
      status: 'success',
      data: student,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        message: 'A student with this email already exists.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to update student';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    const id = Array.isArray(idParam) ? idParam[0] : idParam;

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Student ID must be a valid UUID.',
      });
      return;
    }

    const existingStudent = await getStudentById(id);

    if (!existingStudent) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found.',
      });
      return;
    }

    const deletedStudent = await deleteStudentById(id);

    res.status(200).json({
      status: 'success',
      message: 'Student deleted successfully.',
      data: deletedStudent,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete student';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export default {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};
