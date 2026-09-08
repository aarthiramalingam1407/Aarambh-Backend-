import { Request, Response } from 'express';

import { getCareerById } from '../services/career.service';
import { getSkillById } from '../services/skill.service';
import {
  createCareerSkill,
  deleteCareerSkill,
  getCareerSkill,
  getCareerSkills,
  isDuplicateCareerSkillError,
  updateCareerSkill,
} from '../services/career-skill.service';

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const isValidImportance = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
};

const getParamValue = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

const validateUuid = (value: string, label: string, res: Response): boolean => {
  if (isValidUuid(value)) {
    return true;
  }

  res.status(400).json({
    status: 'error',
    message: `${label} must be a valid UUID.`,
  });
  return false;
};

export const getCareerSkillsForCareer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const careerId = getParamValue(req.params.careerId);

    if (!validateUuid(careerId, 'Career ID', res)) {
      return;
    }

    const career = await getCareerById(careerId);

    if (!career) {
      res.status(404).json({
        status: 'error',
        message: 'Career not found.',
      });
      return;
    }

    const careerSkills = await getCareerSkills(careerId);

    res.status(200).json({
      status: 'success',
      data: careerSkills,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch career skills';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const assignSkillToCareer = async (req: Request, res: Response): Promise<void> => {
  try {
    const careerId = getParamValue(req.params.careerId);

    if (!validateUuid(careerId, 'Career ID', res)) {
      return;
    }

    const career = await getCareerById(careerId);

    if (!career) {
      res.status(404).json({
        status: 'error',
        message: 'Career not found.',
      });
      return;
    }

    const body = req.body ?? {};
    const { skillId, importance = 1 } = body as {
      skillId?: unknown;
      importance?: unknown;
    };

    if (typeof skillId !== 'string' || !isValidUuid(skillId)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill ID must be a valid UUID.',
      });
      return;
    }

    if (!isValidImportance(importance)) {
      res.status(400).json({
        status: 'error',
        message: 'Importance must be an integer between 1 and 5.',
      });
      return;
    }

    const skill = await getSkillById(skillId);

    if (!skill) {
      res.status(404).json({
        status: 'error',
        message: 'Skill not found.',
      });
      return;
    }

    const careerSkill = await createCareerSkill(careerId, skillId, importance);

    res.status(201).json({
      status: 'success',
      data: careerSkill,
    });
  } catch (error: unknown) {
    if (isDuplicateCareerSkillError(error)) {
      res.status(409).json({
        status: 'error',
        message: 'This skill is already assigned to the career.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to assign skill to career';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const updateCareerSkillImportance = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const careerId = getParamValue(req.params.careerId);
    const skillId = getParamValue(req.params.skillId);

    if (!validateUuid(careerId, 'Career ID', res) || !validateUuid(skillId, 'Skill ID', res)) {
      return;
    }

    const { importance } = (req.body ?? {}) as { importance?: unknown };

    if (!isValidImportance(importance)) {
      res.status(400).json({
        status: 'error',
        message: 'Importance must be an integer between 1 and 5.',
      });
      return;
    }

    const existingCareerSkill = await getCareerSkill(careerId, skillId);

    if (!existingCareerSkill) {
      res.status(404).json({
        status: 'error',
        message: 'Career skill relationship not found.',
      });
      return;
    }

    const careerSkill = await updateCareerSkill(careerId, skillId, importance);

    res.status(200).json({
      status: 'success',
      data: careerSkill,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update career skill';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const removeSkillFromCareer = async (req: Request, res: Response): Promise<void> => {
  try {
    const careerId = getParamValue(req.params.careerId);
    const skillId = getParamValue(req.params.skillId);

    if (!validateUuid(careerId, 'Career ID', res) || !validateUuid(skillId, 'Skill ID', res)) {
      return;
    }

    const existingCareerSkill = await getCareerSkill(careerId, skillId);

    if (!existingCareerSkill) {
      res.status(404).json({
        status: 'error',
        message: 'Career skill relationship not found.',
      });
      return;
    }

    await deleteCareerSkill(careerId, skillId);

    res.status(200).json({
      status: 'success',
      message: 'Skill removed from career successfully.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to remove skill from career';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export default {
  assignSkillToCareer,
  getCareerSkillsForCareer,
  updateCareerSkillImportance,
  removeSkillFromCareer,
};
