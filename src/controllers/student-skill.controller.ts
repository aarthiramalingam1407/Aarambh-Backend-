import { Request, Response } from 'express';

import { getSkillById } from '../services/skill.service';
import { getStudentById } from '../services/student.service';
import {
  createStudentSkill,
  deleteStudentSkill,
  getStudentSkill,
  getStudentSkills,
  isDuplicateStudentSkillError,
  updateStudentSkill,
} from '../services/student-skill.service';

const isValidUuid = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
};

const isValidProficiencyLevel = (value: unknown): value is number => {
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

export const getStudentSkillsForStudent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const studentId = getParamValue(req.params.studentId);

    if (!validateUuid(studentId, 'Student ID', res)) {
      return;
    }

    const student = await getStudentById(studentId);

    if (!student) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found.',
      });
      return;
    }

    const studentSkills = await getStudentSkills(studentId);

    res.status(200).json({
      status: 'success',
      data: studentSkills,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch student skills';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const assignSkillToStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = getParamValue(req.params.studentId);

    if (!validateUuid(studentId, 'Student ID', res)) {
      return;
    }

    const student = await getStudentById(studentId);

    if (!student) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found.',
      });
      return;
    }

    const body = req.body ?? {};
    const { skillId, proficiencyLevel } = body as {
      skillId?: unknown;
      proficiencyLevel?: unknown;
    };

    if (typeof skillId !== 'string' || !isValidUuid(skillId)) {
      res.status(400).json({
        status: 'error',
        message: 'Skill ID must be a valid UUID.',
      });
      return;
    }

    if (!isValidProficiencyLevel(proficiencyLevel)) {
      res.status(400).json({
        status: 'error',
        message: 'Proficiency level must be an integer between 1 and 5.',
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

    const studentSkill = await createStudentSkill(studentId, skillId, proficiencyLevel);

    res.status(201).json({
      status: 'success',
      data: studentSkill,
    });
  } catch (error: unknown) {
    if (isDuplicateStudentSkillError(error)) {
      res.status(409).json({
        status: 'error',
        message: 'This skill is already assigned to the student.',
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to assign skill to student';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const updateStudentSkillProficiency = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const studentId = getParamValue(req.params.studentId);
    const skillId = getParamValue(req.params.skillId);

    if (!validateUuid(studentId, 'Student ID', res) || !validateUuid(skillId, 'Skill ID', res)) {
      return;
    }

    const { proficiencyLevel } = (req.body ?? {}) as { proficiencyLevel?: unknown };

    if (!isValidProficiencyLevel(proficiencyLevel)) {
      res.status(400).json({
        status: 'error',
        message: 'Proficiency level must be an integer between 1 and 5.',
      });
      return;
    }

    const existingStudentSkill = await getStudentSkill(studentId, skillId);

    if (!existingStudentSkill) {
      res.status(404).json({
        status: 'error',
        message: 'Student skill relationship not found.',
      });
      return;
    }

    const studentSkill = await updateStudentSkill(studentId, skillId, proficiencyLevel);

    res.status(200).json({
      status: 'success',
      data: studentSkill,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update student skill';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export const removeSkillFromStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = getParamValue(req.params.studentId);
    const skillId = getParamValue(req.params.skillId);

    if (!validateUuid(studentId, 'Student ID', res) || !validateUuid(skillId, 'Skill ID', res)) {
      return;
    }

    const existingStudentSkill = await getStudentSkill(studentId, skillId);

    if (!existingStudentSkill) {
      res.status(404).json({
        status: 'error',
        message: 'Student skill relationship not found.',
      });
      return;
    }

    await deleteStudentSkill(studentId, skillId);

    res.status(200).json({
      status: 'success',
      message: 'Skill removed from student successfully.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to remove skill from student';

    res.status(500).json({
      status: 'error',
      message,
    });
  }
};

export default {
  assignSkillToStudent,
  getStudentSkillsForStudent,
  updateStudentSkillProficiency,
  removeSkillFromStudent,
};
