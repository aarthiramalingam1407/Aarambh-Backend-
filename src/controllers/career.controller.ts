import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

import {
  createCareer as createCareerService,
  deleteCareerById,
  getAllCareers,
  getCareerById,
  type CreateCareerInput,
  type UpdateCareerInput,
  updateCareer as updateCareerService,
} from '../services/career.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

export const getCareers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const careers = await getAllCareers();

    res.status(200).json({
      status: 'success',
      data: careers,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch careers';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const getCareer = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Career ID must be a valid UUID.',
      });
      return;
    }

    const career = await getCareerById(id);

    if (!career) {
      res.status(404).json({
        status: 'error',
        message: 'Career not found.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: career,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch career';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const createCareer = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateCareerInput>;
    const { slug, title, description } = body;

    if (!isNonEmptyString(slug)) {
      res.status(400).json({
        status: 'error',
        message: 'Career slug is required.',
      });
      return;
    }

    if (!isNonEmptyString(title)) {
      res.status(400).json({
        status: 'error',
        message: 'Career title is required.',
      });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({
        status: 'error',
        message: 'Career description must be a non-empty string when provided.',
      });
      return;
    }

    const career = await createCareerService({
      slug: slug.trim(),
      title: title.trim(),
      description: description === undefined || description === null ? null : description.trim(),
    });

    res.status(201).json({
      status: 'success',
      data: career,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        message: 'A career with this slug already exists.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to create career';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const updateCareer = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Career ID must be a valid UUID.',
      });
      return;
    }

    const existingCareer = await getCareerById(id);

    if (!existingCareer) {
      res.status(404).json({
        status: 'error',
        message: 'Career not found.',
      });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateCareerInput>;
    const { slug, title, description } = body;

    if (slug !== undefined && !isNonEmptyString(slug)) {
      res.status(400).json({
        status: 'error',
        message: 'Career slug must be a non-empty string when provided.',
      });
      return;
    }

    if (title !== undefined && !isNonEmptyString(title)) {
      res.status(400).json({
        status: 'error',
        message: 'Career title must be a non-empty string when provided.',
      });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({
        status: 'error',
        message: 'Career description must be a non-empty string when provided.',
      });
      return;
    }

    const career = await updateCareerService(id, {
      slug: slug?.trim(),
      title: title?.trim(),
      description: description === undefined ? undefined : description === null ? null : description.trim(),
    });

    res.status(200).json({
      status: 'success',
      data: career,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        message: 'A career with this slug already exists.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to update career';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const deleteCareer = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = getParamValue(req.params.id);

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Career ID must be a valid UUID.',
      });
      return;
    }

    const existingCareer = await getCareerById(id);

    if (!existingCareer) {
      res.status(404).json({
        status: 'error',
        message: 'Career not found.',
      });
      return;
    }

    const deletedCareer = await deleteCareerById(id);

    res.status(200).json({
      status: 'success',
      message: 'Career deleted successfully.',
      data: deletedCareer,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete career';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export default {
  getCareers,
  getCareer,
  createCareer,
  updateCareer,
  deleteCareer,
};
