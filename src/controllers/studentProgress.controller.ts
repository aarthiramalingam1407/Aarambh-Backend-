import { ProgressStatus } from '@prisma/client';
import { Request, Response } from 'express';

import {
  createStudentProgress as createStudentProgressService,
  deleteStudentProgressById,
  getAllStudentProgress,
  getStudentProgressById,
  type CreateStudentProgressInput,
  type UpdateStudentProgressInput,
  updateStudentProgress as updateStudentProgressService,
} from '../services/studentProgress.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

const isProgressStatus = (value: unknown): value is ProgressStatus => {
  return Object.values(ProgressStatus).includes(value as ProgressStatus);
};

const isProgressPercent = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100;
};

const isValidDate = (value: unknown): value is string | Date => {
  if (!(typeof value === 'string' || value instanceof Date)) {
    return false;
  }

  return !Number.isNaN(new Date(value).getTime());
};

const handleStudentProgressError = (
  error: unknown,
  res: Response,
  fallbackMessage: string,
): void => {
  if (error instanceof Error) {
    if (
      error.message === 'Student not found' ||
      error.message === 'Roadmap topic not found' ||
      error.message === 'Student progress not found' ||
      error.message === 'Student or roadmap topic not found'
    ) {
      res.status(404).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (error.message === 'Student progress already exists for this student and roadmap topic') {
      res.status(409).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (
      error.message === 'Student ID is required' ||
      error.message === 'Roadmap topic ID is required' ||
      error.message === 'Status must be a valid ProgressStatus' ||
      error.message === 'Progress percent must be an integer from 0 to 100' ||
      error.message === 'Started at must be a valid date' ||
      error.message === 'Completed at must be a valid date'
    ) {
      res.status(400).json({ status: 'error', message: `${error.message}.` });
      return;
    }
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ status: 'error', message });
};

export const getStudentProgressRecords = async (_req: Request, res: Response): Promise<void> => {
  try {
    const records = await getAllStudentProgress();

    res.status(200).json({ status: 'success', data: records });
  } catch (error: unknown) {
    handleStudentProgressError(error, res, 'Failed to fetch student progress');
  }
};

export const getStudentProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Student progress ID must be a valid UUID.' });
      return;
    }

    const record = await getStudentProgressById(id);

    if (!record) {
      res.status(404).json({ status: 'error', message: 'Student progress not found.' });
      return;
    }

    res.status(200).json({ status: 'success', data: record });
  } catch (error: unknown) {
    handleStudentProgressError(error, res, 'Failed to fetch student progress');
  }
};

export const createStudentProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateStudentProgressInput>;
    const { studentId, roadmapTopicId, status, progressPercent, startedAt, completedAt } = body;

    if (!isNonEmptyString(studentId) || !isValidUuid(studentId.trim())) {
      res.status(400).json({ status: 'error', message: 'Student ID must be a valid UUID.' });
      return;
    }

    if (!isNonEmptyString(roadmapTopicId) || !isValidUuid(roadmapTopicId.trim())) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic ID must be a valid UUID.' });
      return;
    }

    if (status !== undefined && !isProgressStatus(status)) {
      res.status(400).json({ status: 'error', message: 'Status must be a valid ProgressStatus.' });
      return;
    }

    if (progressPercent !== undefined && !isProgressPercent(progressPercent)) {
      res.status(400).json({ status: 'error', message: 'Progress percent must be an integer from 0 to 100.' });
      return;
    }

    if (startedAt !== undefined && startedAt !== null && !isValidDate(startedAt)) {
      res.status(400).json({ status: 'error', message: 'Started at must be a valid date when provided.' });
      return;
    }

    if (completedAt !== undefined && completedAt !== null && !isValidDate(completedAt)) {
      res.status(400).json({ status: 'error', message: 'Completed at must be a valid date when provided.' });
      return;
    }

    const record = await createStudentProgressService({
      studentId: studentId.trim(),
      roadmapTopicId: roadmapTopicId.trim(),
      status,
      progressPercent,
      startedAt,
      completedAt,
    });

    res.status(201).json({ status: 'success', data: record });
  } catch (error: unknown) {
    handleStudentProgressError(error, res, 'Failed to create student progress');
  }
};

export const updateStudentProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Student progress ID must be a valid UUID.' });
      return;
    }

    const existingRecord = await getStudentProgressById(id);

    if (!existingRecord) {
      res.status(404).json({ status: 'error', message: 'Student progress not found.' });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateStudentProgressInput>;
    const { studentId, roadmapTopicId, status, progressPercent, startedAt, completedAt } = body;

    if (studentId !== undefined && (!isNonEmptyString(studentId) || !isValidUuid(studentId.trim()))) {
      res.status(400).json({ status: 'error', message: 'Student ID must be a valid UUID when provided.' });
      return;
    }

    if (roadmapTopicId !== undefined && (!isNonEmptyString(roadmapTopicId) || !isValidUuid(roadmapTopicId.trim()))) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic ID must be a valid UUID when provided.' });
      return;
    }

    if (status !== undefined && !isProgressStatus(status)) {
      res.status(400).json({ status: 'error', message: 'Status must be a valid ProgressStatus when provided.' });
      return;
    }

    if (progressPercent !== undefined && !isProgressPercent(progressPercent)) {
      res.status(400).json({
        status: 'error',
        message: 'Progress percent must be an integer from 0 to 100 when provided.',
      });
      return;
    }

    if (startedAt !== undefined && startedAt !== null && !isValidDate(startedAt)) {
      res.status(400).json({
        status: 'error',
        message: 'Started at must be a valid date when provided.',
      });
      return;
    }

    if (completedAt !== undefined && completedAt !== null && !isValidDate(completedAt)) {
      res.status(400).json({
        status: 'error',
        message: 'Completed at must be a valid date when provided.',
      });
      return;
    }

    const record = await updateStudentProgressService(id, {
      studentId: studentId === undefined ? undefined : studentId.trim(),
      roadmapTopicId: roadmapTopicId === undefined ? undefined : roadmapTopicId.trim(),
      status,
      progressPercent,
      startedAt,
      completedAt,
    });

    res.status(200).json({ status: 'success', data: record });
  } catch (error: unknown) {
    handleStudentProgressError(error, res, 'Failed to update student progress');
  }
};

export const deleteStudentProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Student progress ID must be a valid UUID.' });
      return;
    }

    const existingRecord = await getStudentProgressById(id);

    if (!existingRecord) {
      res.status(404).json({ status: 'error', message: 'Student progress not found.' });
      return;
    }

    const deletedRecord = await deleteStudentProgressById(id);

    res.status(200).json({ status: 'success', data: deletedRecord });
  } catch (error: unknown) {
    handleStudentProgressError(error, res, 'Failed to delete student progress');
  }
};

export default {
  getStudentProgressRecords,
  getStudentProgress,
  createStudentProgress,
  updateStudentProgress,
  deleteStudentProgress,
};
