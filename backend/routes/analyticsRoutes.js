import express from 'express';
import {
  getCalendarData,
  getDashboardAnalytics,
  getMonthlyReport,
  getWeeklyReport,
  getYearlyReport,
} from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/dashboard', getDashboardAnalytics);
router.get('/calendar', getCalendarData);
router.get('/weekly', getWeeklyReport);
router.get('/monthly', getMonthlyReport);
router.get('/yearly', getYearlyReport);

export default router;
