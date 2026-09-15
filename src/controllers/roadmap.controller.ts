import { Request, Response } from 'express';

import {
  createRoadmap as createRoadmapService,
  deleteRoadmapById,
  getAllRoadmaps,
  getRoadmapById,
  type CreateRoadmapInput,
  type UpdateRoadmapInput,
  updateRoadmap as updateRoadmapService,
} from '../services/roadmap.service';
import { RoadmapStatus } from '@prisma/client';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

const isValidStatus = (value: unknown): value is RoadmapStatus => {
  return typeof value === 'string' && Object.values(RoadmapStatus).includes(value as RoadmapStatus);
};

const handleValidationError = (error: unknown, res: Response, fallbackMessage: string): boolean => {
  if (error instanceof Error) {
    if (error.message === 'Student not found' || error.message === 'Career not found') {
      res.status(404).json({ status: 'error', message: `${error.message}.` });
      return true;
    }

    if (error.message === 'Roadmap not found') {
      res.status(404).json({ status: 'error', message: 'Roadmap not found.' });
      return true;
    }
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ status: 'error', message });
  return true;
};

export const getRoadmaps = async (_req: Request, res: Response): Promise<void> => {
  try {
    const roadmaps = await getAllRoadmaps();

    res.status(200).json({
      status: 'success',
      data: roadmaps,
    });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to fetch roadmaps');
  }
};

export const getRoadmap = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Roadmap ID must be a valid UUID.' });
      return;
    }

    const roadmap = await getRoadmapById(id);

    if (!roadmap) {
      res.status(404).json({ status: 'error', message: 'Roadmap not found.' });
      return;
    }

    res.status(200).json({ status: 'success', data: roadmap });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to fetch roadmap');
  }
};

export const createRoadmap = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateRoadmapInput>;
    const { studentId, careerId, title, description, status } = body;

    if (!isNonEmptyString(studentId)) {
      res.status(400).json({ status: 'error', message: 'Student ID is required.' });
      return;
    }

    if (!isNonEmptyString(title)) {
      res.status(400).json({ status: 'error', message: 'Roadmap title is required.' });
      return;
    }

    if (careerId !== undefined && careerId !== null && !isNonEmptyString(careerId)) {
      res.status(400).json({ status: 'error', message: 'Career ID must be a non-empty string when provided.' });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({ status: 'error', message: 'Roadmap description must be a non-empty string when provided.' });
      return;
    }

    if (status !== undefined && !isValidStatus(status)) {
      res.status(400).json({ status: 'error', message: 'Roadmap status is invalid.' });
      return;
    }

    const roadmap = await createRoadmapService({
      studentId: studentId.trim(),
      careerId: careerId === undefined || careerId === null ? null : careerId.trim(),
      title: title.trim(),
      description: description === undefined || description === null ? null : description.trim(),
      status,
    });

    res.status(201).json({ status: 'success', data: roadmap });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to create roadmap');
  }
};

export const updateRoadmap = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Roadmap ID must be a valid UUID.' });
      return;
    }

    const existingRoadmap = await getRoadmapById(id);

    if (!existingRoadmap) {
      res.status(404).json({ status: 'error', message: 'Roadmap not found.' });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateRoadmapInput>;
    const { studentId, careerId, title, description, status } = body;

    if (studentId !== undefined && !isNonEmptyString(studentId)) {
      res.status(400).json({ status: 'error', message: 'Student ID must be a non-empty string when provided.' });
      return;
    }

    if (careerId !== undefined && careerId !== null && !isNonEmptyString(careerId)) {
      res.status(400).json({ status: 'error', message: 'Career ID must be a non-empty string when provided.' });
      return;
    }

    if (title !== undefined && !isNonEmptyString(title)) {
      res.status(400).json({ status: 'error', message: 'Roadmap title must be a non-empty string when provided.' });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({ status: 'error', message: 'Roadmap description must be a non-empty string when provided.' });
      return;
    }

    if (status !== undefined && !isValidStatus(status)) {
      res.status(400).json({ status: 'error', message: 'Roadmap status is invalid.' });
      return;
    }

    const roadmap = await updateRoadmapService(id, {
      studentId: studentId?.trim(),
      careerId: careerId === undefined ? undefined : careerId === null ? null : careerId.trim(),
      title: title?.trim(),
      description: description === undefined ? undefined : description === null ? null : description.trim(),
      status,
    });

    res.status(200).json({ status: 'success', data: roadmap });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to update roadmap');
  }
};

export const deleteRoadmap = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({ status: 'error', message: 'Roadmap ID must be a valid UUID.' });
      return;
    }

    const existingRoadmap = await getRoadmapById(id);

    if (!existingRoadmap) {
      res.status(404).json({ status: 'error', message: 'Roadmap not found.' });
      return;
    }

    const deletedRoadmap = await deleteRoadmapById(id);

    res.status(200).json({
      status: 'success',
      message: 'Roadmap deleted successfully.',
      data: deletedRoadmap,
    });
  } catch (error: unknown) {
    handleValidationError(error, res, 'Failed to delete roadmap');
  }
};

export default {
  getRoadmaps,
  getRoadmap,
  createRoadmap,
  updateRoadmap,
  deleteRoadmap,
};