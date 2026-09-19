import { Request, Response } from 'express';

import {
  createAssessment as createAssessmentService,
  deleteAssessmentById,
  getAllAssessments,
  getAssessmentById,
  type CreateAssessmentInput,
  type UpdateAssessmentInput,
  updateAssessment as updateAssessmentService,
} from '../services/assessment.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

export const getAssessments = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assessments = await getAllAssessments();

    res.status(200).json({
      status: 'success',
      data: assessments,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch assessments';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const getAssessment = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment ID must be a valid UUID.',
      });
      return;
    }

    const assessment = await getAssessmentById(id);

    if (!assessment) {
      res.status(404).json({
        status: 'error',
        message: 'Assessment not found.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: assessment,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch assessment';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const createAssessment = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateAssessmentInput>;
    const { title, description } = body;

    if (!isNonEmptyString(title)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment title is required.',
      });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment description must be a non-empty string when provided.',
      });
      return;
    }

    const assessment = await createAssessmentService({
      title: title.trim(),
      description: description === undefined || description === null ? null : description.trim(),
    });

    res.status(201).json({
      status: 'success',
      data: assessment,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create assessment';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const updateAssessment = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment ID must be a valid UUID.',
      });
      return;
    }

    const existingAssessment = await getAssessmentById(id);

    if (!existingAssessment) {
      res.status(404).json({
        status: 'error',
        message: 'Assessment not found.',
      });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateAssessmentInput>;
    const { title, description } = body;

    if (title !== undefined && !isNonEmptyString(title)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment title must be a non-empty string when provided.',
      });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment description must be a non-empty string when provided.',
      });
      return;
    }

    const assessment = await updateAssessmentService(id, {
      title: title?.trim(),
      description: description === undefined ? undefined : description === null ? null : description.trim(),
    });

    res.status(200).json({
      status: 'success',
      data: assessment,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update assessment';

    if (message === 'Assessment not found') {
      res.status(404).json({
        status: 'error',
        message: 'Assessment not found.',
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const deleteAssessment = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Assessment ID must be a valid UUID.',
      });
      return;
    }

    const existingAssessment = await getAssessmentById(id);

    if (!existingAssessment) {
      res.status(404).json({
        status: 'error',
        message: 'Assessment not found.',
      });
      return;
    }

    const deletedAssessment = await deleteAssessmentById(id);

    res.status(200).json({
      status: 'success',
      data: deletedAssessment,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete assessment';

    if (message === 'Assessment not found') {
      res.status(404).json({
        status: 'error',
        message: 'Assessment not found.',
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export default {
  getAssessments,
  getAssessment,
  createAssessment,
  updateAssessment,
  deleteAssessment,
};
