import SavingsBox from '../models/SavingsBox.js';
import SavingsTransaction from '../models/SavingsTransaction.js';
import { AppError } from '../middleware/errorHandler.js';
import { getISTDateKey, istKeyToDate } from '../utils/istDate.js';
import { syncBoxBalance } from './boxController.js';

export const getTransactions = async (req, res, next) => {
  try {
    const {
      search = '',
      boxId = '',
      startDate = '',
      endDate = '',
      month = '',
      year = '',
      sortBy = 'date',
      sortOrder = 'desc',
      page = 1,
      limit = 15,
    } = req.query;

    const filter = {};

    if (boxId) {
      filter.savingsBox = boxId;
    }

    if (startDate || endDate) {
      filter.dateKey = {};
      if (startDate) filter.dateKey.$gte = getISTDateKey(startDate);
      if (endDate) filter.dateKey.$lte = getISTDateKey(endDate);
    } else if (month && year) {
      const mm = String(Number(month)).padStart(2, '0');
      const yy = String(Number(year));
      filter.dateKey = { $regex: `^${yy}-${mm}-` };
    } else if (year) {
      filter.dateKey = { $regex: `^${Number(year)}-` };
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      const matchingBoxes = await SavingsBox.find({
        name: { $regex: q, $options: 'i' },
      }).select('_id');
      const boxIds = matchingBoxes.map((b) => b._id);

      filter.$or = [
        { description: { $regex: q, $options: 'i' } },
        ...(boxIds.length ? [{ savingsBox: { $in: boxIds } }] : []),
      ];
    }

    const dir = sortOrder === 'asc' ? 1 : -1;
    const sortObj =
      sortBy === 'amount'
        ? { amount: dir, dateKey: -1, createdAt: -1 }
        : { dateKey: dir, createdAt: dir };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [transactions, totalCount, totalSumAgg] = await Promise.all([
      SavingsTransaction.find(filter)
        .populate('savingsBox', 'name colorTheme icon targetAmount')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      SavingsTransaction.countDocuments(filter),
      SavingsTransaction.aggregate([
        { $match: filter },
        { $group: { _id: null, totalAmount: { $sum: '$amount' } } },
      ]),
    ]);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / limitNum)),
        filteredTotalAmount: totalSumAgg[0]?.totalAmount || 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createTransaction = async (req, res, next) => {
  try {
    const { amount, date, savingsBox, description } = req.body;

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount < 1) {
      throw new AppError('Deposit amount must be at least ₹1', 400);
    }

    const box = await SavingsBox.findById(savingsBox);
    if (!box) {
      throw new AppError('Selected savings box not found', 404);
    }

    const dateKey = getISTDateKey(date || new Date());
    const istDate = istKeyToDate(dateKey);

    const tx = await SavingsTransaction.create({
      amount: numAmount,
      date: istDate,
      dateKey,
      savingsBox: box._id,
      description: description ? String(description).trim() : '',
    });

    await syncBoxBalance(box._id);

    const populated = await SavingsTransaction.findById(tx._id)
      .populate('savingsBox', 'name colorTheme icon targetAmount')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Savings added successfully',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

export const updateTransaction = async (req, res, next) => {
  try {
    const { amount, date, savingsBox, description } = req.body;
    const tx = await SavingsTransaction.findById(req.params.id);
    if (!tx) throw new AppError('Transaction not found', 404);

    const previousBoxId = tx.savingsBox;

    if (amount !== undefined) {
      const numAmount = Number(amount);
      if (!Number.isFinite(numAmount) || numAmount < 1) {
        throw new AppError('Deposit amount must be at least ₹1', 400);
      }
      tx.amount = numAmount;
    }

    if (date !== undefined) {
      const dateKey = getISTDateKey(date);
      tx.dateKey = dateKey;
      tx.date = istKeyToDate(dateKey);
    }

    if (savingsBox !== undefined) {
      const box = await SavingsBox.findById(savingsBox);
      if (!box) throw new AppError('Selected savings box not found', 404);
      tx.savingsBox = box._id;
    }

    if (description !== undefined) {
      tx.description = String(description).trim();
    }

    await tx.save();

    await syncBoxBalance(tx.savingsBox);
    if (String(previousBoxId) !== String(tx.savingsBox)) {
      await syncBoxBalance(previousBoxId);
    }

    const populated = await SavingsTransaction.findById(tx._id)
      .populate('savingsBox', 'name colorTheme icon targetAmount')
      .lean();

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteTransaction = async (req, res, next) => {
  try {
    const tx = await SavingsTransaction.findById(req.params.id);
    if (!tx) throw new AppError('Transaction not found', 404);

    const boxId = tx.savingsBox;
    await SavingsTransaction.findByIdAndDelete(tx._id);
    await syncBoxBalance(boxId);

    res.json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
