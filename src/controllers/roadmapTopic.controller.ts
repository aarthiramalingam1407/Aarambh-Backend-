import { Request, Response } from 'express';

import {
  createRoadmapTopic as createRoadmapTopicService,
  deleteRoadmapTopicById,
  getAllRoadmapTopics,
  getRoadmapTopicById,
  type CreateRoadmapTopicInput,
  type UpdateRoadmapTopicInput,
  updateRoadmapTopic as updateRoadmapTopicService,
} from '../services/roadmapTopic.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

const isPositiveInteger = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
};

const isValidDescription = (value: unknown): value is string | null => {
  return value === null || typeof value === 'string';
};

const handleValidationError = (error: unknown, res: Response, fallbackMessage: string): void => {
  if (error instanceof Error) {
    if (error.message === 'Roadmap not found' || error.message === 'Roadmap topic not found') {
      res.status(404).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (error.message === 'A roadmap topic with this position already exists for the roadmap') {
      res.status(409).json({ status: 'error', message: `${error.message}.` });
      return;
    }

    if (
      error.message === 'Roadmap ID is required' ||
      error.message === 'Roadmap topic title is required' ||
      error.message === 'Position must be a positive integer' ||
      error.message === 'Estimated minutes must be a positive integer'
    ) {
      res.status(400).json({ status: 'error', message: `${error.message}.` });
      return;
    }
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ status: 'error', message });
};

export const getRoadmapTopics = async (_req: Request, res: Response): Promise<void> => {
  try {
    const roadmapTopics = await getAllRoadmapTopics();

    res.status(200).json({
      status: 'success',
      data: roadmapTopics,
    });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to fetch roadmap topics');
  }
};

export const getRoadmapTopic = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic ID must be a valid UUID.' });
      return;
    }

    const roadmapTopic = await getRoadmapTopicById(id);

    if (!roadmapTopic) {
      res.status(404).json({ status: 'error', message: 'Roadmap topic not found.' });
      return;
    }

    res.status(200).json({ status: 'success', data: roadmapTopic });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to fetch roadmap topic');
  }
};

export const createRoadmapTopic = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateRoadmapTopicInput>;
    const { roadmapId, title, description, position, estimatedMinutes } = body;

    if (!isNonEmptyString(roadmapId)) {
      res.status(400).json({ status: 'error', message: 'Roadmap ID is required.' });
      return;
    }

    if (!isNonEmptyString(title)) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic title is required.' });
      return;
    }

    if (!isPositiveInteger(position)) {
      res.status(400).json({ status: 'error', message: 'Position must be a positive integer.' });
      return;
    }

    if (description !== undefined && !isValidDescription(description)) {
      res.status(400).json({ status: 'error', message: 'Description must be a string or null when provided.' });
      return;
    }

    if (estimatedMinutes !== undefined && estimatedMinutes !== null && !isPositiveInteger(estimatedMinutes)) {
      res.status(400).json({ status: 'error', message: 'Estimated minutes must be a positive integer when provided.' });
      return;
    }

    const roadmapTopic = await createRoadmapTopicService({
      roadmapId: roadmapId.trim(),
      title: title.trim(),
      description: description === undefined ? undefined : description === null ? null : description.trim(),
      position,
      estimatedMinutes: estimatedMinutes === undefined ? undefined : estimatedMinutes,
    });

    res.status(201).json({ status: 'success', data: roadmapTopic });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to create roadmap topic');
  }
};

export const updateRoadmapTopic = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic ID must be a valid UUID.' });
      return;
    }

    const existingRoadmapTopic = await getRoadmapTopicById(id);

    if (!existingRoadmapTopic) {
      res.status(404).json({ status: 'error', message: 'Roadmap topic not found.' });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateRoadmapTopicInput>;
    const { roadmapId, title, description, position, estimatedMinutes } = body;

    if (roadmapId !== undefined && !isNonEmptyString(roadmapId)) {
      res.status(400).json({ status: 'error', message: 'Roadmap ID must be a non-empty string when provided.' });
      return;
    }

    if (title !== undefined && !isNonEmptyString(title)) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic title must be a non-empty string when provided.' });
      return;
    }

    if (description !== undefined && !isValidDescription(description)) {
      res.status(400).json({ status: 'error', message: 'Description must be a string or null when provided.' });
      return;
    }

    if (position !== undefined && !isPositiveInteger(position)) {
      res.status(400).json({ status: 'error', message: 'Position must be a positive integer when provided.' });
      return;
    }

    if (estimatedMinutes !== undefined && estimatedMinutes !== null && !isPositiveInteger(estimatedMinutes)) {
      res.status(400).json({ status: 'error', message: 'Estimated minutes must be a positive integer when provided.' });
      return;
    }

    const roadmapTopic = await updateRoadmapTopicService(id, {
      roadmapId: roadmapId === undefined ? undefined : roadmapId.trim(),
      title: title === undefined ? undefined : title.trim(),
      description: description === undefined ? undefined : description === null ? null : description.trim(),
      position,
      estimatedMinutes,
    });

    res.status(200).json({ status: 'success', data: roadmapTopic });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to update roadmap topic');
  }
};

export const deleteRoadmapTopic = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Roadmap topic ID must be a valid UUID.' });
      return;
    }

    const existingRoadmapTopic = await getRoadmapTopicById(id);

    if (!existingRoadmapTopic) {
      res.status(404).json({ status: 'error', message: 'Roadmap topic not found.' });
      return;
    }

    const deletedRoadmapTopic = await deleteRoadmapTopicById(id);

    res.status(200).json({
      status: 'success',
      data: deletedRoadmapTopic,
    });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to delete roadmap topic');
  }
};

export default {
  getRoadmapTopics,
  getRoadmapTopic,
  createRoadmapTopic,
  updateRoadmapTopic,
  deleteRoadmapTopic,
};
