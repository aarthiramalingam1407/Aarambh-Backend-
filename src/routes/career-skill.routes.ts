import { Router } from 'express';

import {
  assignSkillToCareer,
  getCareerSkillsForCareer,
  removeSkillFromCareer,
  updateCareerSkillImportance,
} from '../controllers/career-skill.controller';

const router = Router();

router.post('/', assignSkillToCareer);
router.get('/', getCareerSkillsForCareer);
router.put('/:skillId', updateCareerSkillImportance);
router.delete('/:skillId', removeSkillFromCareer);

export default router;
