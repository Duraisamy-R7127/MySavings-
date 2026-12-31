import SavingsGoal from '../models/SavingsGoal.js';
import SavingsTransaction from '../models/SavingsTransaction.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  getISTDateKey,
  getMonthRangeIST,
  getTodayISTKey,
  getWeekRangeIST,
  getYearRangeIST,
  parseISTKey,
} from '../utils/istDate.js';

async function computeGoalSavedAmount(goal) {
  const todayKey = getTodayISTKey();
  const { year, month } = parseISTKey(todayKey);

  const match = {};
  if (goal.savingsBox) {
    match.savingsBox = goal.savingsBox;
  }

  if (goal.type === 'daily') {
    match.dateKey = todayKey;
  } else if (goal.type === 'weekly') {
    const { startKey, endKey } = getWeekRangeIST(todayKey);
    match.dateKey = { $gte: startKey, $lte: endKey };
  } else if (goal.type === 'monthly') {
    const { startKey, endKey } = getMonthRangeIST(year, month);
    match.dateKey = { $gte: startKey, $lte: endKey };
  } else if (goal.type === 'yearly') {
    const { startKey, endKey } = getYearRangeIST(year);
    match.dateKey = { $gte: startKey, $lte: endKey };
  } else if (goal.type === 'custom') {
    if (goal.startDateKey || goal.endDateKey) {
      match.dateKey = {};
      if (goal.startDateKey) match.dateKey.$gte = goal.startDateKey;
      if (goal.endDateKey) match.dateKey.$lte = goal.endDateKey;
    }
  }

  const agg = await SavingsTransaction.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  return agg[0]?.total || 0;
}

export const getGoals = async (req, res, next) => {
  try {
    const goals = await SavingsGoal.find()
      .populate('savingsBox', 'name colorTheme icon')
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await Promise.all(
      goals.map(async (goal) => {
        const savedAmount = await computeGoalSavedAmount(goal);
        const remainingAmount = Math.max(0, goal.targetAmount - savedAmount);
        const progressPercentage =
          goal.targetAmount > 0
            ? Math.min(100, Number(((savedAmount / goal.targetAmount) * 100).toFixed(1)))
            : 0;

        return {
          ...goal,
          savedAmount,
          remainingAmount,
          progressPercentage,
        };
      })
    );

    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const { title, type, targetAmount, startDateKey, endDateKey, colorTheme, savingsBox } = req.body;

    if (!title || !String(title).trim()) {
      throw new AppError('Goal title is required', 400);
    }

    const target = Number(targetAmount);
    if (!Number.isFinite(target) || target < 1) {
      throw new AppError('Target amount must be at least ₹1', 400);
    }

    const goal = await SavingsGoal.create({
      title: String(title).trim(),
      type,
      targetAmount: target,
      startDateKey: startDateKey ? getISTDateKey(startDateKey) : null,
      endDateKey: endDateKey ? getISTDateKey(endDateKey) : null,
      colorTheme: colorTheme || 'cyan-blue',
      savingsBox: savingsBox || null,
    });

    const savedAmount = await computeGoalSavedAmount(goal);
    const remainingAmount = Math.max(0, goal.targetAmount - savedAmount);
    const progressPercentage =
      goal.targetAmount > 0
        ? Math.min(100, Number(((savedAmount / goal.targetAmount) * 100).toFixed(1)))
        : 0;

    res.status(201).json({
      success: true,
      message: 'Savings goal created successfully',
      data: {
        ...goal.toObject(),
        savedAmount,
        remainingAmount,
        progressPercentage,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findById(req.params.id);
    if (!goal) throw new AppError('Savings goal not found', 404);

    const { title, type, targetAmount, startDateKey, endDateKey, colorTheme, savingsBox } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) throw new AppError('Goal title cannot be empty', 400);
      goal.title = String(title).trim();
    }
    if (type !== undefined) goal.type = type;
    if (targetAmount !== undefined) {
      const target = Number(targetAmount);
      if (!Number.isFinite(target) || target < 1) {
        throw new AppError('Target amount must be at least ₹1', 400);
      }
      goal.targetAmount = target;
    }
    if (startDateKey !== undefined) goal.startDateKey = startDateKey ? getISTDateKey(startDateKey) : null;
    if (endDateKey !== undefined) goal.endDateKey = endDateKey ? getISTDateKey(endDateKey) : null;
    if (colorTheme !== undefined) goal.colorTheme = colorTheme;
    if (savingsBox !== undefined) goal.savingsBox = savingsBox || null;

    await goal.save();
    const savedAmount = await computeGoalSavedAmount(goal);
    const remainingAmount = Math.max(0, goal.targetAmount - savedAmount);
    const progressPercentage =
      goal.targetAmount > 0
        ? Math.min(100, Number(((savedAmount / goal.targetAmount) * 100).toFixed(1)))
        : 0;

    res.json({
      success: true,
      message: 'Savings goal updated successfully',
      data: {
        ...goal.toObject(),
        savedAmount,
        remainingAmount,
        progressPercentage,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findById(req.params.id);
    if (!goal) throw new AppError('Savings goal not found', 404);

    await SavingsGoal.findByIdAndDelete(goal._id);
    res.json({ success: true, message: 'Savings goal deleted successfully' });
  } catch (err) {
    next(err);
  }
};
