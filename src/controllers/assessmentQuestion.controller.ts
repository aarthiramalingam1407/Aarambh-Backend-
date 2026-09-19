import { QuestionType } from '@prisma/client';
import { Request, Response } from 'express';

import {
  createAssessmentQuestion as createAssessmentQuestionService,
  deleteAssessmentQuestionById,
  getAllAssessmentQuestions,
  getAssessmentQuestionById,
  type CreateAssessmentQuestionInput,
  type UpdateAssessmentQuestionInput,
  updateAssessmentQuestion as updateAssessmentQuestionService,
} from '../services/assessmentQuestion.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

const isQuestionType = (value: unknown): value is QuestionType => {
  return Object.values(QuestionType).includes(value as QuestionType);
};

const isNonNegativeInteger = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
};

const handleAssessmentQuestionError = (
  error: unknown,
  res: Response,
  fallbackMessage: string,
): void => {
  if (error instanceof Error) {
    if (error.message === 'Assessment not found' || error.message === 'Assessment question not found') {
      res.status(404).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (error.message === 'An assessment question with this position already exists for the assessment') {
      res.status(409).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (
      error.message === 'Assessment ID is required' ||
      error.message === 'Assessment question text is required' ||
      error.message === 'Position must be a non-negative integer' ||
      error.message === 'Points must be a non-negative integer' ||
      error.message === 'Question type must be a valid QuestionType'
    ) {
      res.status(400).json({ status: 'error', message: `${error.message}.` });
      return;
    }
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ status: 'error', message });
};

export const getAssessmentQuestions = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assessmentQuestions = await getAllAssessmentQuestions();

    res.status(200).json({
      status: 'success',
      data: assessmentQuestions,
    });
  } catch (error: unknown) {
    handleAssessmentQuestionError(error, res, 'Failed to fetch assessment questions');
  }
};

export const getAssessmentQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Assessment question ID must be a valid UUID.' });
      return;
    }

    const assessmentQuestion = await getAssessmentQuestionById(id);

    if (!assessmentQuestion) {
      res.status(404).json({ status: 'error', message: 'Assessment question not found.' });
      return;
    }

    res.status(200).json({ status: 'success', data: assessmentQuestion });
  } catch (error: unknown) {
    handleAssessmentQuestionError(error, res, 'Failed to fetch assessment question');
  }
};

export const createAssessmentQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateAssessmentQuestionInput>;
    const { assessmentId, questionText, questionType, options, position, points } = body;

    if (!isNonEmptyString(assessmentId) || !isValidUuid(assessmentId.trim())) {
      res.status(400).json({ status: 'error', message: 'Assessment ID must be a valid UUID.' });
      return;
    }

    if (!isNonEmptyString(questionText)) {
      res.status(400).json({ status: 'error', message: 'Assessment question text is required.' });
      return;
    }

    if (!isQuestionType(questionType)) {
      res.status(400).json({ status: 'error', message: 'Question type must be a valid QuestionType.' });
      return;
    }

    if (!isNonNegativeInteger(position)) {
      res.status(400).json({ status: 'error', message: 'Position must be a non-negative integer.' });
      return;
    }

    if (points !== undefined && !isNonNegativeInteger(points)) {
      res.status(400).json({ status: 'error', message: 'Points must be a non-negative integer when provided.' });
      return;
    }

    const assessmentQuestion = await createAssessmentQuestionService({
      assessmentId: assessmentId.trim(),
      questionText: questionText.trim(),
      questionType,
      options,
      position,
      points,
    });

    res.status(201).json({ status: 'success', data: assessmentQuestion });
  } catch (error: unknown) {
    handleAssessmentQuestionError(error, res, 'Failed to create assessment question');
  }
};

export const updateAssessmentQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Assessment question ID must be a valid UUID.' });
      return;
    }

    const existingAssessmentQuestion = await getAssessmentQuestionById(id);

    if (!existingAssessmentQuestion) {
      res.status(404).json({ status: 'error', message: 'Assessment question not found.' });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateAssessmentQuestionInput>;
    const { assessmentId, questionText, questionType, options, position, points } = body;

    if (assessmentId !== undefined && (!isNonEmptyString(assessmentId) || !isValidUuid(assessmentId.trim()))) {
      res.status(400).json({ status: 'error', message: 'Assessment ID must be a valid UUID when provided.' });
      return;
    }

    if (questionText !== undefined && !isNonEmptyString(questionText)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment question text must be a non-empty string when provided.',
      });
      return;
    }

    if (questionType !== undefined && !isQuestionType(questionType)) {
      res.status(400).json({ status: 'error', message: 'Question type must be a valid QuestionType when provided.' });
      return;
    }

    if (position !== undefined && !isNonNegativeInteger(position)) {
      res.status(400).json({
        status: 'error',
        message: 'Position must be a non-negative integer when provided.',
      });
      return;
    }

    if (points !== undefined && !isNonNegativeInteger(points)) {
      res.status(400).json({
        status: 'error',
        message: 'Points must be a non-negative integer when provided.',
      });
      return;
    }

    const assessmentQuestion = await updateAssessmentQuestionService(id, {
      assessmentId: assessmentId === undefined ? undefined : assessmentId.trim(),
      questionText: questionText === undefined ? undefined : questionText.trim(),
      questionType,
      options,
      position,
      points,
    });

    res.status(200).json({ status: 'success', data: assessmentQuestion });
  } catch (error: unknown) {
    handleAssessmentQuestionError(error, res, 'Failed to update assessment question');
  }
};

export const deleteAssessmentQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Assessment question ID must be a valid UUID.' });
      return;
    }

    const existingAssessmentQuestion = await getAssessmentQuestionById(id);

    if (!existingAssessmentQuestion) {
      res.status(404).json({ status: 'error', message: 'Assessment question not found.' });
      return;
    }

    const deletedAssessmentQuestion = await deleteAssessmentQuestionById(id);

    res.status(200).json({ status: 'success', data: deletedAssessmentQuestion });
  } catch (error: unknown) {
    handleAssessmentQuestionError(error, res, 'Failed to delete assessment question');
  }
};

export default {
  getAssessmentQuestions,
  getAssessmentQuestion,
  createAssessmentQuestion,
  updateAssessmentQuestion,
  deleteAssessmentQuestion,
};