import { Router } from 'express';

import {
  createStudentProgress,
  deleteStudentProgress,
  getStudentProgress,
  getStudentProgressRecords,
  updateStudentProgress,
} from '../controllers/studentProgress.controller';

const router = Router();

router.get('/', getStudentProgressRecords);
router.get('/:id', getStudentProgress);
router.post('/', createStudentProgress);
router.put('/:id', updateStudentProgress);
router.delete('/:id', deleteStudentProgress);

export default router;
