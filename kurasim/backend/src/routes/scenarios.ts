import express from 'express';
import { getScenarios, getScenario, createScenario, deleteScenario } from '../controllers/scenarios';
import { protect } from '../middleware/auth';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getScenarios)
  .post(createScenario);

router.route('/:id')
  .get(getScenario)
  .delete(deleteScenario);

export default router;