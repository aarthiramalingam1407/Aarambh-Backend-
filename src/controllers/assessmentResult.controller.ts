import { Request, Response } from 'express';

import {
  createAssessmentResult as createAssessmentResultService,
  deleteAssessmentResultById,
  getAllAssessmentResults,
  getAssessmentResultById,
  type CreateAssessmentResultInput,
  type UpdateAssessmentResultInput,
  updateAssessmentResult as updateAssessmentResultService,
} from '../services/assessmentResult.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

const isNonNegativeNumber = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
};

const isValidDate = (value: unknown): value is string | Date => {
  if (!(typeof value === 'string' || value instanceof Date)) {
    return false;
  }

  return !Number.isNaN(new Date(value).getTime());
};

const isJsonValue = (value: unknown): boolean => {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return true;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value);
  }

  if (Array.isArray(value)) {
    return value.every(isJsonValue);
  }

  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).every(isJsonValue);
  }

  return false;
};

const handleAssessmentResultError = (
  error: unknown,
  res: Response,
  fallbackMessage: string,
): void => {
  if (error instanceof Error) {
    if (
      error.message === 'Student not found' ||
      error.message === 'Assessment not found' ||
      error.message === 'Assessment result not found' ||
      error.message === 'Referenced Student or Assessment not found'
    ) {
      res.status(404).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (
      error.message === 'Student ID is required' ||
      error.message === 'Assessment ID is required' ||
      error.message === 'Score must be a non-negative numeric value' ||
      error.message === 'Max score must be a non-negative numeric value' ||
      error.message === 'Score must not exceed max score' ||
      error.message === 'Completed at must be a valid date'
    ) {
      res.status(400).json({ status: 'error', message: `${error.message}.` });
      return;
    }
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ status: 'error', message });
};

export const getAssessmentResults = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assessmentResults = await getAllAssessmentResults();

    res.status(200).json({
      status: 'success',
      data: assessmentResults,
    });
  } catch (error: unknown) {
    handleAssessmentResultError(error, res, 'Failed to fetch assessment results');
  }
};

export const getAssessmentResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Assessment result ID must be a valid UUID.' });
      return;
    }

    const assessmentResult = await getAssessmentResultById(id);

    if (!assessmentResult) {
      res.status(404).json({ status: 'error', message: 'Assessment result not found.' });
      return;
    }

    res.status(200).json({ status: 'success', data: assessmentResult });
  } catch (error: unknown) {
    handleAssessmentResultError(error, res, 'Failed to fetch assessment result');
  }
};

export const createAssessmentResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateAssessmentResultInput>;
    const { studentId, assessmentId, score, maxScore, answers, completedAt } = body;

    if (!isNonEmptyString(studentId) || !isValidUuid(studentId.trim())) {
      res.status(400).json({ status: 'error', message: 'Student ID must be a valid UUID.' });
      return;
    }

    if (!isNonEmptyString(assessmentId) || !isValidUuid(assessmentId.trim())) {
      res.status(400).json({ status: 'error', message: 'Assessment ID must be a valid UUID.' });
      return;
    }

    if (!isNonNegativeNumber(score)) {
      res.status(400).json({ status: 'error', message: 'Score must be a non-negative number.' });
      return;
    }

    if (!isNonNegativeNumber(maxScore)) {
      res.status(400).json({ status: 'error', message: 'Max score must be a non-negative number.' });
      return;
    }

    if (score > maxScore) {
      res.status(400).json({ status: 'error', message: 'Score must not exceed max score.' });
      return;
    }

    if (!isValidDate(completedAt)) {
      res.status(400).json({ status: 'error', message: 'Completed at must be a valid date.' });
      return;
    }

    if (answers !== undefined && !isJsonValue(answers)) {
      res.status(400).json({ status: 'error', message: 'Answers must be valid JSON when provided.' });
      return;
    }

    const assessmentResult = await createAssessmentResultService({
      studentId: studentId.trim(),
      assessmentId: assessmentId.trim(),
      score,
      maxScore,
      answers,
      completedAt,
    });

    res.status(201).json({ status: 'success', data: assessmentResult });
  } catch (error: unknown) {
    handleAssessmentResultError(error, res, 'Failed to create assessment result');
  }
};

export const updateAssessmentResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Assessment result ID must be a valid UUID.' });
      return;
    }

    const existingAssessmentResult = await getAssessmentResultById(id);

    if (!existingAssessmentResult) {
      res.status(404).json({ status: 'error', message: 'Assessment result not found.' });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateAssessmentResultInput>;
    const { studentId, assessmentId, score, maxScore, answers, completedAt } = body;
    const effectiveScore = score === undefined ? Number(existingAssessmentResult.score) : score;
    const effectiveMaxScore = maxScore === undefined ? Number(existingAssessmentResult.maxScore) : maxScore;

    if (studentId !== undefined && (!isNonEmptyString(studentId) || !isValidUuid(studentId.trim()))) {
      res.status(400).json({ status: 'error', message: 'Student ID must be a valid UUID when provided.' });
      return;
    }

    if (assessmentId !== undefined && (!isNonEmptyString(assessmentId) || !isValidUuid(assessmentId.trim()))) {
      res.status(400).json({ status: 'error', message: 'Assessment ID must be a valid UUID when provided.' });
      return;
    }

    if (score !== undefined && !isNonNegativeNumber(score)) {
      res.status(400).json({ status: 'error', message: 'Score must be a non-negative number when provided.' });
      return;
    }

    if (maxScore !== undefined && !isNonNegativeNumber(maxScore)) {
      res.status(400).json({ status: 'error', message: 'Max score must be a non-negative number when provided.' });
      return;
    }

    if (!isNonNegativeNumber(effectiveScore) || !isNonNegativeNumber(effectiveMaxScore)) {
      res.status(400).json({ status: 'error', message: 'Score and max score must be non-negative numbers.' });
      return;
    }

    if (effectiveScore > effectiveMaxScore) {
      res.status(400).json({ status: 'error', message: 'Score must not exceed max score.' });
      return;
    }

    if (completedAt !== undefined && !isValidDate(completedAt)) {
      res.status(400).json({ status: 'error', message: 'Completed at must be a valid date when provided.' });
      return;
    }

    if (answers !== undefined && !isJsonValue(answers)) {
      res.status(400).json({ status: 'error', message: 'Answers must be valid JSON when provided.' });
      return;
    }

    const assessmentResult = await updateAssessmentResultService(id, {
      studentId: studentId === undefined ? undefined : studentId.trim(),
      assessmentId: assessmentId === undefined ? undefined : assessmentId.trim(),
      score,
      maxScore,
      answers,
      completedAt,
    });

    res.status(200).json({ status: 'success', data: assessmentResult });
  } catch (error: unknown) {
    handleAssessmentResultError(error, res, 'Failed to update assessment result');
  }
};

export const deleteAssessmentResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Assessment result ID must be a valid UUID.' });
      return;
    }

    const existingAssessmentResult = await getAssessmentResultById(id);

    if (!existingAssessmentResult) {
      res.status(404).json({ status: 'error', message: 'Assessment result not found.' });
      return;
    }

    const deletedAssessmentResult = await deleteAssessmentResultById(id);

    res.status(200).json({ status: 'success', data: deletedAssessmentResult });
  } catch (error: unknown) {
    handleAssessmentResultError(error, res, 'Failed to delete assessment result');
  }
};

export default {
  getAssessmentResults,
  getAssessmentResult,
  createAssessmentResult,
  updateAssessmentResult,
  deleteAssessmentResult,
};
