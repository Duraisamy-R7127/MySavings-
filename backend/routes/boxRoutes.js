import express from 'express';
import {
  createBox,
  deleteBox,
  getBoxById,
  getBoxes,
  updateBox,
} from '../controllers/boxController.js';

const router = express.Router();

router.route('/').get(getBoxes).post(createBox);
router.route('/:id').get(getBoxById).put(updateBox).delete(deleteBox);

export default router;
