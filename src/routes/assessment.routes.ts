import { Router } from 'express';

import {
  createAssessment,
  deleteAssessment,
  getAssessment,
  getAssessments,
  updateAssessment,
} from '../controllers/assessment.controller';

const router = Router();

router.get('/', getAssessments);
router.get('/:id', getAssessment);
router.post('/', createAssessment);
router.put('/:id', updateAssessment);
router.delete('/:id', deleteAssessment);

export default router;
