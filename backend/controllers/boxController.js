import SavingsBox from '../models/SavingsBox.js';
import SavingsTransaction from '../models/SavingsTransaction.js';
import { AppError } from '../middleware/errorHandler.js';

const FIXED_ACCOUNTS = [
  {
    accountType: 'savings_box',
    name: 'Savings Box',
    icon: 'PiggyBank',
    colorTheme: 'premium-teal',
    description: 'Physical cash savings stored in your Savings Box',
  },
  {
    accountType: 'indian_bank',
    name: 'Indian Bank',
    icon: 'Landmark',
    colorTheme: 'royal-blue',
    description: 'Money deposited into your Indian Bank account',
  },
];

/**
 * Ensures the two fixed accounts (savings_box and indian_bank) exist in MongoDB
 * while preserving any existing user data.
 */
export async function ensureFixedBoxes() {
  for (const cfg of FIXED_ACCOUNTS) {
    let box = await SavingsBox.findOne({ accountType: cfg.accountType });
    if (!box) {
      box = await SavingsBox.findOne({ name: new RegExp(`^${cfg.name}$`, 'i') });
      if (box) {
        box.accountType = cfg.accountType;
        box.name = cfg.name;
        box.icon = cfg.icon;
        box.colorTheme = cfg.colorTheme;
        if (!box.description) box.description = cfg.description;
        await box.save();
      } else {
        await SavingsBox.create({
          accountType: cfg.accountType,
          name: cfg.name,
          icon: cfg.icon,
          colorTheme: cfg.colorTheme,
          description: cfg.description,
          targetAmount: 0,
          currentBalance: 0,
        });
      }
    }
  }

  return SavingsBox.find({
    accountType: { $in: ['savings_box', 'indian_bank'] },
  }).lean();
}

/**
 * Recalculates and persists currentBalance for a given box ID from real transactions.
 */
export async function syncBoxBalance(boxId) {
  const agg = await SavingsTransaction.aggregate([
    { $match: { savingsBox: boxId } },
    { $group: { _id: '$savingsBox', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  const total = agg[0]?.total || 0;
  await SavingsBox.findByIdAndUpdate(boxId, { currentBalance: total });
  return total;
}

export const getBoxes = async (req, res, next) => {
  try {
    const boxes = await ensureFixedBoxes();

    const stats = await SavingsTransaction.aggregate([
      {
        $group: {
          _id: '$savingsBox',
          totalSaved: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          lastDepositDateKey: { $max: '$dateKey' },
        },
      },
    ]);

    const statsMap = new Map(stats.map((s) => [String(s._id), s]));

    // Always return Savings Box first, Indian Bank second
    const order = { savings_box: 0, indian_bank: 1 };
    const enriched = boxes
      .sort((a, b) => (order[a.accountType] ?? 9) - (order[b.accountType] ?? 9))
      .map((box) => {
        const boxStat = statsMap.get(String(box._id));
        const currentBalance = boxStat?.totalSaved || 0;
        const remainingAmount =
          box.targetAmount > 0 ? Math.max(0, box.targetAmount - currentBalance) : 0;
        const progressPercentage =
          box.targetAmount > 0
            ? Math.min(100, Number(((currentBalance / box.targetAmount) * 100).toFixed(1)))
            : 0;

        return {
          ...box,
          currentBalance,
          remainingAmount,
          progressPercentage,
          transactionCount: boxStat?.transactionCount || 0,
          lastDepositDateKey: boxStat?.lastDepositDateKey || null,
        };
      });

    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
};

export const getBoxById = async (req, res, next) => {
  try {
    const box = await SavingsBox.findById(req.params.id).lean();
    if (!box || !['savings_box', 'indian_bank'].includes(box.accountType)) {
      throw new AppError('Savings account not found', 404);
    }

    const transactions = await SavingsTransaction.find({ savingsBox: box._id })
      .sort({ dateKey: -1, createdAt: -1 })
      .lean();

    const currentBalance = transactions.reduce((sum, tx) => sum + tx.amount, 0);

    res.json({
      success: true,
      data: {
        ...box,
        currentBalance,
        transactionCount: transactions.length,
        transactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createBox = async (req, res, next) => {
  return next(
    new AppError(
      'Creating additional boxes is disabled. Only Savings Box and Indian Bank are allowed.',
      403
    )
  );
};

export const updateBox = async (req, res, next) => {
  return next(
    new AppError(
      'The two fixed accounts (Savings Box and Indian Bank) cannot be renamed or modified.',
      403
    )
  );
};

export const deleteBox = async (req, res, next) => {
  return next(
    new AppError(
      'Deleting fixed accounts (Savings Box or Indian Bank) is not allowed.',
      403
    )
  );
};
