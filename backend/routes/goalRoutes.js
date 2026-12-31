import express from 'express';
import {
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
} from '../controllers/goalController.js';

const router = express.Router();

router.route('/').get(getGoals).post(createGoal);
router.route('/:id').put(updateGoal).delete(deleteGoal);

export default router;
