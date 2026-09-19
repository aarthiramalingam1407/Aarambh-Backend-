import { Router } from 'express';

import {
  createAssessmentQuestion,
  deleteAssessmentQuestion,
  getAssessmentQuestion,
  getAssessmentQuestions,
  updateAssessmentQuestion,
} from '../controllers/assessmentQuestion.controller';

const router = Router();

router.get('/', getAssessmentQuestions);
router.get('/:id', getAssessmentQuestion);
router.post('/', createAssessmentQuestion);
router.put('/:id', updateAssessmentQuestion);
router.delete('/:id', deleteAssessmentQuestion);

export default router;