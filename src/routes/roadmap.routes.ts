import { Router } from 'express';

import {
  createRoadmap,
  deleteRoadmap,
  getRoadmap,
  getRoadmaps,
  updateRoadmap,
} from '../controllers/roadmap.controller';

const router = Router();

router.get('/', getRoadmaps);
router.get('/:id', getRoadmap);
router.post('/', createRoadmap);
router.put('/:id', updateRoadmap);
router.delete('/:id', deleteRoadmap);

export default router;