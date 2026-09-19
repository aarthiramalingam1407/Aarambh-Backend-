import { AssessmentQuestion, Prisma, QuestionType } from '@prisma/client';

import { prisma } from '../config/database';

export type CreateAssessmentQuestionInput = {
  assessmentId: string;
  questionText: string;
  questionType: QuestionType;
  options?: Prisma.InputJsonValue | null;
  position: number;
  points?: number;
};

export type UpdateAssessmentQuestionInput = Partial<CreateAssessmentQuestionInput> & {
  assessmentId?: string;
  questionText?: string;
  questionType?: QuestionType;
  options?: Prisma.InputJsonValue | null;
  position?: number;
  points?: number;
};

const validateAssessmentId = (assessmentId: string): string => {
  if (typeof assessmentId !== 'string' || !assessmentId.trim()) {
    throw new Error('Assessment ID is required');
  }

  return assessmentId.trim();
};

const validateNonNegativeInteger = (value: number, fieldName: string): number => {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${fieldName} must be a non-negative integer`);
  }

  return value;
};

const validateQuestionType = (questionType: QuestionType): QuestionType => {
  if (!Object.values(QuestionType).includes(questionType)) {
    throw new Error('Question type must be a valid QuestionType');
  }

  return questionType;
};

const validateAssessmentReference = async (assessmentId: string): Promise<void> => {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
  });

  if (!assessment) {
    throw new Error('Assessment not found');
  }
};

const handlePrismaError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new Error('An assessment question with this position already exists for the assessment');
    }

    if (error.code === 'P2025') {
      throw new Error('Assessment question not found');
    }
  }

  throw error;
};

export const getAllAssessmentQuestions = async (): Promise<AssessmentQuestion[]> => {
  return prisma.assessmentQuestion.findMany();
};

export const getAssessmentQuestionById = async (
  id: string,
): Promise<AssessmentQuestion | null> => {
  return prisma.assessmentQuestion.findUnique({
    where: { id },
  });
};

export const createAssessmentQuestion = async (
  data: CreateAssessmentQuestionInput,
): Promise<AssessmentQuestion> => {
  const assessmentId = validateAssessmentId(data.assessmentId);
  const questionText = data.questionText.trim();
  const questionType = validateQuestionType(data.questionType);
  const position = validateNonNegativeInteger(data.position, 'Position');
  const points =
    data.points === undefined ? 1 : validateNonNegativeInteger(data.points, 'Points');

  if (!questionText) {
    throw new Error('Assessment question text is required');
  }

  await validateAssessmentReference(assessmentId);

  try {
    return await prisma.assessmentQuestion.create({
      data: {
        assessmentId,
        questionText,
        questionType,
        options: data.options === undefined || data.options === null ? Prisma.JsonNull : data.options,
        position,
        points,
      },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const updateAssessmentQuestion = async (
  id: string,
  data: UpdateAssessmentQuestionInput,
): Promise<AssessmentQuestion> => {
  const updateData: Prisma.AssessmentQuestionUpdateInput = {};

  if (data.assessmentId !== undefined) {
    updateData.assessment = {
      connect: { id: validateAssessmentId(data.assessmentId) },
    };
  }

  if (data.questionText !== undefined) {
    const questionText = data.questionText.trim();

    if (!questionText) {
      throw new Error('Assessment question text is required');
    }

    updateData.questionText = questionText;
  }

  if (data.questionType !== undefined) {
    updateData.questionType = validateQuestionType(data.questionType);
  }

  if (data.options !== undefined) {
    updateData.options = data.options === null ? Prisma.JsonNull : data.options;
  }

  if (data.position !== undefined) {
    updateData.position = validateNonNegativeInteger(data.position, 'Position');
  }

  if (data.points !== undefined) {
    updateData.points = validateNonNegativeInteger(data.points, 'Points');
  }

  const currentQuestion = await prisma.assessmentQuestion.findUnique({
    where: { id },
  });

  if (!currentQuestion) {
    throw new Error('Assessment question not found');
  }

  await validateAssessmentReference(data.assessmentId ?? currentQuestion.assessmentId);

  try {
    return await prisma.assessmentQuestion.update({
      where: { id },
      data: updateData,
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export const deleteAssessmentQuestionById = async (id: string): Promise<AssessmentQuestion> => {
  try {
    return await prisma.assessmentQuestion.delete({
      where: { id },
    });
  } catch (error: unknown) {
    return handlePrismaError(error);
  }
};

export default {
  getAllAssessmentQuestions,
  getAssessmentQuestionById,
  createAssessmentQuestion,
  updateAssessmentQuestion,
  deleteAssessmentQuestionById,
};