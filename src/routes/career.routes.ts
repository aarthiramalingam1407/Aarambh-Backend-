import { Router } from 'express';

import {
  assignSkillToCareer,
  getCareerSkillsForCareer,
  removeSkillFromCareer,
  updateCareerSkillImportance,
} from '../controllers/career-skill.controller';
import {
  createCareer,
  deleteCareer,
  getCareer,
  getCareers,
  updateCareer,
} from '../controllers/career.controller';

const router = Router();

router.get('/', getCareers);
router.get('/:id', getCareer);
router.post('/', createCareer);
router.put('/:id', updateCareer);
router.delete('/:id', deleteCareer);
router.post('/:careerId/skills', assignSkillToCareer);
router.get('/:careerId/skills', getCareerSkillsForCareer);
router.put('/:careerId/skills/:skillId', updateCareerSkillImportance);
router.delete('/:careerId/skills/:skillId', removeSkillFromCareer);

export default router;
