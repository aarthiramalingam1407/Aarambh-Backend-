import { Router } from 'express';

import {
  assignSkillToStudent,
  getStudentSkillsForStudent,
  removeSkillFromStudent,
  updateStudentSkillProficiency,
} from '../controllers/student-skill.controller';
import {
  createStudent,
  deleteStudent,
  getStudent,
  getStudents,
  updateStudent,
} from '../controllers/student.controller';

const router = Router();

router.get('/', getStudents);
router.get('/:id', getStudent);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);
router.post('/:studentId/skills', assignSkillToStudent);
router.get('/:studentId/skills', getStudentSkillsForStudent);
router.put('/:studentId/skills/:skillId', updateStudentSkillProficiency);
router.delete('/:studentId/skills/:skillId', removeSkillFromStudent);

export default router;
