import { Router } from 'express';

import {
  createAssessmentResult,
  deleteAssessmentResult,
  getAssessmentResult,
  getAssessmentResults,
  updateAssessmentResult,
} from '../controllers/assessmentResult.controller';

const router = Router();

router.get('/', getAssessmentResults);
router.get('/:id', getAssessmentResult);
router.post('/', createAssessmentResult);
router.put('/:id', updateAssessmentResult);
router.delete('/:id', deleteAssessmentResult);

export default router;
