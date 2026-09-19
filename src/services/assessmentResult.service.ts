import { AssessmentResult, Prisma } from '@prisma/client';

import { prisma } from '../config/database';

type NumericInput = number | string | Prisma.Decimal;

export type CreateAssessmentResultInput = {
  studentId: string;
  assessmentId: string;
  score: NumericInput;
  maxScore: NumericInput;
  answers?: Prisma.InputJsonValue | null;
  completedAt: Date | string;
};

export type UpdateAssessmentResultInput = Partial<CreateAssessmentResultInput> & {
  studentId?: string;
  assessmentId?: string;
  score?: NumericInput;
  maxScore?: NumericInput;
  answers?: Prisma.InputJsonValue | null;
  completedAt?: Date | string;
};

const validateId = (value: string, fieldName: string): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${fieldName} is required`);
  }

  return value.trim();
};

const toNonNegativeDecimal = (value: NumericInput, fieldName: string): Prisma.Decimal => {
  let decimal: Prisma.Decimal;

  try {
    decimal = new Prisma.Decimal(value);
  } catch {
    throw new Error(`${fieldName} must be a non-negative numeric value`);
  }

  if (!decimal.isFinite() || decimal.isNegative()) {
    throw new Error(`${fieldName} must be a non-negative numeric value`);
  }

  return decimal;
};

const toValidDate = (value: Date | string): Date => {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error('Completed at must be a valid date');
  }

  return date;
};

const validateReferences = async (studentId: string, assessmentId: string): Promise<void> => {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
  });

  if (!student) {
    throw new Error('Student not found');
  }

  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
  });

  if (!assessment) {
    throw new Error('Assessment not found');
  }
};

const validateScoreRange = (score: Prisma.Decimal, maxScore: Prisma.Decimal): void => {
  if (score.gt(maxScore)) {
    throw new Error('Score must not exceed max score');
  }
};

const handlePrismaError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2003') {
      throw new Error('Referenced Student or Assessment not found');
    }

    if (error.code === 'P2025') {
      throw new Error('Assessment result not found');
    }
  }

  throw error;
};

export const getAllAssessmentResults = async (): Promise<AssessmentResult[]> => {
  return prisma.assessmentResult.findMany();
};

export const getAssessmentResultById = async (
  id: string,
): Promise<AssessmentResult | null> => {
  return prisma.assessmentResult.findUnique({
    where: { id },
  });
};

export const createAssessmentResult = async (
  data: CreateAssessmentResultInput,
): Promise<AssessmentResult> => {
  const studentId = validateId(data.studentId, 'Student ID');
  const assessmentId = validateId(data.assessmentId, 'Assessment ID');
  const score = toNonNegativeDecimal(data.score, 'Score');
  const maxScore = toNonNegativeDecimal(data.maxScore, 'Max score');
  const completedAt = toValidDate(data.completedAt);

  validateScoreRange(score, maxScore);
  await validateReferences(studentId, assessmentId);

  try {
    return await prisma.assessmentResult.create({
      data: {
        studentId,
        assessmentId,
        score,
        maxScore,
        answers: data.answers === undefined || data.answers === null ? Prisma.JsonNull : data.answers,
        completedAt,
      },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const updateAssessmentResult = async (
  id: string,
  data: UpdateAssessmentResultInput,
): Promise<AssessmentResult> => {
  const currentResult = await prisma.assessmentResult.findUnique({
    where: { id },
  });

  if (!currentResult) {
    throw new Error('Assessment result not found');
  }

  const studentId = data.studentId === undefined
    ? currentResult.studentId
    : validateId(data.studentId, 'Student ID');
  const assessmentId = data.assessmentId === undefined
    ? currentResult.assessmentId
    : validateId(data.assessmentId, 'Assessment ID');
  const score = data.score === undefined
    ? new Prisma.Decimal(currentResult.score)
    : toNonNegativeDecimal(data.score, 'Score');
  const maxScore = data.maxScore === undefined
    ? new Prisma.Decimal(currentResult.maxScore)
    : toNonNegativeDecimal(data.maxScore, 'Max score');

  validateScoreRange(score, maxScore);
  await validateReferences(studentId, assessmentId);

  const updateData: Prisma.AssessmentResultUpdateInput = {
    score,
    maxScore,
  };

  if (data.studentId !== undefined) {
    updateData.student = { connect: { id: studentId } };
  }

  if (data.assessmentId !== undefined) {
    updateData.assessment = { connect: { id: assessmentId } };
  }

  if (data.answers !== undefined) {
    updateData.answers = data.answers === null ? Prisma.JsonNull : data.answers;
  }

  if (data.completedAt !== undefined) {
    updateData.completedAt = toValidDate(data.completedAt);
  }

  try {
    return await prisma.assessmentResult.update({
      where: { id },
      data: updateData,
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const deleteAssessmentResultById = async (id: string): Promise<AssessmentResult> => {
  try {
    return await prisma.assessmentResult.delete({
      where: { id },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export default {
  getAllAssessmentResults,
  getAssessmentResultById,
  createAssessmentResult,
  updateAssessmentResult,
  deleteAssessmentResultById,
};
