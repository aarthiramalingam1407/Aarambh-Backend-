import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

import {
  createSkill as createSkillService,
  deleteSkillById,
  getAllSkills,
  getSkillById,
  type CreateSkillInput,
  type UpdateSkillInput,
  updateSkill as updateSkillService,
} from '../services/skill.service';

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

export const getSkills = async (_req: Request, res: Response): Promise<void> => {
  try {
    const skills = await getAllSkills();

    res.status(200).json({
      status: 'success',
      data: skills,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch skills';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const getSkill = async (req: Request, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    const id = Array.isArray(idParam) ? idParam[0] : idParam;

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill ID must be a valid UUID.',
      });
      return;
    }

    const skill = await getSkillById(id);

    if (!skill) {
      res.status(404).json({
        status: 'error',
        message: 'Skill not found.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: skill,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch skill';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const createSkill = async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as Partial<CreateSkillInput>;
    const { name, slug, description } = body;

    if (!isNonEmptyString(name)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill name is required.',
      });
      return;
    }

    if (!isNonEmptyString(slug)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill slug is required.',
      });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill description must be a non-empty string when provided.',
      });
      return;
    }

    const skill = await createSkillService({
      name: name.trim(),
      slug: slug.trim(),
      description: description === undefined || description === null ? null : description.trim(),
    });

    res.status(201).json({
      status: 'success',
      data: skill,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        message: 'A skill with this name or slug already exists.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to create skill';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const updateSkill = async (req: Request, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    const id = Array.isArray(idParam) ? idParam[0] : idParam;

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill ID must be a valid UUID.',
      });
      return;
    }

    const existingSkill = await getSkillById(id);

    if (!existingSkill) {
      res.status(404).json({
        status: 'error',
        message: 'Skill not found.',
      });
      return;
    }

    const body = (req.body ?? {}) as Partial<UpdateSkillInput>;
    const { name, slug, description } = body;

    if (name !== undefined && !isNonEmptyString(name)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill name must be a non-empty string when provided.',
      });
      return;
    }

    if (slug !== undefined && !isNonEmptyString(slug)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill slug must be a non-empty string when provided.',
      });
      return;
    }

    if (description !== undefined && description !== null && !isNonEmptyString(description)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill description must be a non-empty string when provided.',
      });
      return;
    }

    const skill = await updateSkillService(id, {
      name: name?.trim(),
      slug: slug?.trim(),
      description: description === undefined ? undefined : description === null ? null : description.trim(),
    });

    res.status(200).json({
      status: 'success',
      data: skill,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        message: 'A skill with this name or slug already exists.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to update skill';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const deleteSkill = async (req: Request, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    const id = Array.isArray(idParam) ? idParam[0] : idParam;

    if (!isValidUuid(id)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill ID must be a valid UUID.',
      });
      return;
    }

    const existingSkill = await getSkillById(id);

    if (!existingSkill) {
      res.status(404).json({
        status: 'error',
        message: 'Skill not found.',
      });
      return;
    }

    const deletedSkill = await deleteSkillById(id);

    res.status(200).json({
      status: 'success',
      message: 'Skill deleted successfully.',
      data: deletedSkill,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete skill';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export default {
  getSkills,
  getSkill,
  createSkill,
  updateSkill,
  deleteSkill,
};
