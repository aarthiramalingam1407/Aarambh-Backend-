import { Router } from 'express';

import {
  assignSkillToStudent,
  getStudentSkillsForStudent,
  removeSkillFromStudent,
  updateStudentSkillProficiency,
} from '../controllers/student-skill.controller';

const router = Router();

router.post('/:studentId/skills', assignSkillToStudent);
router.get('/:studentId/skills', getStudentSkillsForStudent);
router.put('/:studentId/skills/:skillId', updateStudentSkillProficiency);
router.delete('/:studentId/skills/:skillId', removeSkillFromStudent);

export default router;