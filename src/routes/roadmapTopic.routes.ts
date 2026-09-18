import { Router } from 'express';

import {
  createRoadmapTopic,
  deleteRoadmapTopic,
  getRoadmapTopic,
  getRoadmapTopics,
  updateRoadmapTopic,
} from '../controllers/roadmapTopic.controller';

const router = Router();

router.get('/', getRoadmapTopics);
router.get('/:id', getRoadmapTopic);
router.post('/', createRoadmapTopic);
router.put('/:id', updateRoadmapTopic);
router.delete('/:id', deleteRoadmapTopic);

export default router;
