import SavingsBox from '../models/SavingsBox.js';
import SavingsTransaction from '../models/SavingsTransaction.js';
import { ensureFixedBoxes } from './boxController.js';
import {
  addDaysToKey,
  getMonthRangeIST,
  getTodayISTKey,
  getWeekRangeIST,
  getYearRangeIST,
  parseISTKey,
} from '../utils/istDate.js';

function pctChange(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const todayKey = getTodayISTKey();
    const { year, month } = parseISTKey(todayKey);

    const thisWeek = getWeekRangeIST(todayKey);
    const prevWeekAnchor = addDaysToKey(thisWeek.startKey, -1);
    const prevWeek = getWeekRangeIST(prevWeekAnchor);

    const thisMonth = getMonthRangeIST(year, month);
    const prevMonthYear = month === 1 ? year - 1 : year;
    const prevMonthNum = month === 1 ? 12 : month - 1;
    const prevMonth = getMonthRangeIST(prevMonthYear, prevMonthNum);

    const thisYear = getYearRangeIST(year);
    const prevYear = getYearRangeIST(year - 1);

    const [
      overallAgg,
      todayAgg,
      thisWeekAgg,
      prevWeekAgg,
      thisMonthAgg,
      prevMonthAgg,
      thisYearAgg,
      prevYearAgg,
      dailyAgg,
      activeBoxesCount,
      recentTransactions,
    ] = await Promise.all([
      SavingsTransaction.aggregate([
        {
          $group: {
            _id: null,
            totalSavings: { $sum: '$amount' },
            totalTransactions: { $sum: 1 },
            highestDeposit: { $max: '$amount' },
          },
        },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: todayKey } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: thisWeek.startKey, $lte: thisWeek.endKey } } },
        { $group: { _id: '$dateKey', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: prevWeek.startKey, $lte: prevWeek.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: thisMonth.startKey, $lte: thisMonth.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: prevMonth.startKey, $lte: prevMonth.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: thisYear.startKey, $lte: thisYear.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: prevYear.startKey, $lte: prevYear.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      SavingsTransaction.aggregate([
        { $group: { _id: '$dateKey', dayTotal: { $sum: '$amount' }, count: { $sum: '$count' } } },
        { $sort: { dayTotal: -1 } },
      ]),
      SavingsBox.countDocuments(),
      SavingsTransaction.find()
        .populate('savingsBox', 'name colorTheme icon')
        .sort({ dateKey: -1, createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const totalSavings = overallAgg[0]?.totalSavings || 0;
    const totalTransactions = overallAgg[0]?.totalTransactions || 0;
    const highestDeposit = overallAgg[0]?.highestDeposit || 0;

    const todayAmount = todayAgg[0]?.total || 0;
    const todayTransactions = todayAgg[0]?.count || 0;

    const weekMap = new Map(thisWeekAgg.map((d) => [d._id, d]));
    const weeklyBreakdown = thisWeek.days.map((d) => ({
      dateKey: d.dateKey,
      day: d.shortName,
      fullDay: d.dayName,
      amount: weekMap.get(d.dateKey)?.total || 0,
      count: weekMap.get(d.dateKey)?.count || 0,
    }));
    const weeklyAmount = weeklyBreakdown.reduce((s, d) => s + d.amount, 0);
    const prevWeeklyAmount = prevWeekAgg[0]?.total || 0;

    const monthlyAmount = thisMonthAgg[0]?.total || 0;
    const prevMonthlyAmount = prevMonthAgg[0]?.total || 0;

    const yearlyAmount = thisYearAgg[0]?.total || 0;
    const prevYearlyAmount = prevYearAgg[0]?.total || 0;

    const totalSavingDays = dailyAgg.length;
    const averageDailySavings =
      totalSavingDays > 0 ? Math.round(totalSavings / totalSavingDays) : 0;
    const highestSavingDay = dailyAgg[0]
      ? { dateKey: dailyAgg[0]._id, amount: dailyAgg[0].dayTotal }
      : { dateKey: null, amount: 0 };

    const fixedBoxes = await ensureFixedBoxes();
    const boxBalanceAgg = await SavingsTransaction.aggregate([
      {
        $group: {
          _id: '$savingsBox',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);
    const boxBalMap = new Map(boxBalanceAgg.map((b) => [String(b._id), b]));

    const savingsBoxDoc = fixedBoxes.find((b) => b.accountType === 'savings_box');
    const indianBankDoc = fixedBoxes.find((b) => b.accountType === 'indian_bank');

    const savingsBoxBalance = savingsBoxDoc
      ? boxBalMap.get(String(savingsBoxDoc._id))?.total || 0
      : 0;
    const indianBankBalance = indianBankDoc
      ? boxBalMap.get(String(indianBankDoc._id))?.total || 0
      : 0;

    res.json({
      success: true,
      data: {
        todayKey,
        totalSavings,
        accountBalances: {
          savingsBox: savingsBoxBalance,
          indianBank: indianBankBalance,
        },
        today: {
          amount: todayAmount,
          transactions: todayTransactions,
        },
        weekly: {
          amount: weeklyAmount,
          previousAmount: prevWeeklyAmount,
          changePercent: pctChange(weeklyAmount, prevWeeklyAmount),
          startKey: thisWeek.startKey,
          endKey: thisWeek.endKey,
          breakdown: weeklyBreakdown,
        },
        monthly: {
          amount: monthlyAmount,
          previousAmount: prevMonthlyAmount,
          changePercent: pctChange(monthlyAmount, prevMonthlyAmount),
          year,
          month,
        },
        yearly: {
          amount: yearlyAmount,
          previousAmount: prevYearlyAmount,
          changePercent: pctChange(yearlyAmount, prevYearlyAmount),
          year,
        },
        stats: {
          totalSavingDays,
          totalTransactions,
          averageDailySavings,
          highestSavingDay,
          highestDeposit,
          activeBoxesCount,
        },
        recentTransactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getCalendarData = async (req, res, next) => {
  try {
    const todayKey = getTodayISTKey();
    const current = parseISTKey(todayKey);
    const year = Number(req.query.year) || current.year;
    const month = Number(req.query.month) || current.month;

    const { startKey, endKey, daysInMonth } = getMonthRangeIST(year, month);

    const transactions = await SavingsTransaction.find({
      dateKey: { $gte: startKey, $lte: endKey },
    })
      .populate('savingsBox', 'name colorTheme icon')
      .sort({ createdAt: -1 })
      .lean();

    const byDate = {};
    for (const tx of transactions) {
      if (!byDate[tx.dateKey]) {
        byDate[tx.dateKey] = {
          dateKey: tx.dateKey,
          totalAmount: 0,
          count: 0,
          transactions: [],
        };
      }
      byDate[tx.dateKey].totalAmount += tx.amount;
      byDate[tx.dateKey].count += 1;
      byDate[tx.dateKey].transactions.push(tx);
    }

    res.json({
      success: true,
      data: {
        year,
        month,
        daysInMonth,
        startKey,
        endKey,
        days: byDate,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getWeeklyReport = async (req, res, next) => {
  try {
    const anchorKey = req.query.dateKey || getTodayISTKey();
    const week = getWeekRangeIST(anchorKey);

    const transactions = await SavingsTransaction.find({
      dateKey: { $gte: week.startKey, $lte: week.endKey },
    })
      .populate('savingsBox', 'name colorTheme icon')
      .sort({ dateKey: 1, createdAt: -1 })
      .lean();

    const dayMap = new Map();
    for (const d of week.days) {
      dayMap.set(d.dateKey, {
        dateKey: d.dateKey,
        day: d.shortName,
        fullDay: d.dayName,
        amount: 0,
        count: 0,
      });
    }

    for (const tx of transactions) {
      const entry = dayMap.get(tx.dateKey);
      if (entry) {
        entry.amount += tx.amount;
        entry.count += 1;
      }
    }

    const dailyBreakdown = Array.from(dayMap.values());
    const weeklyTotal = dailyBreakdown.reduce((s, d) => s + d.amount, 0);
    const transactionCount = transactions.length;
    const averageDailyDeposit = Math.round(weeklyTotal / 7);

    const highestDay = dailyBreakdown.reduce(
      (best, cur) => (cur.amount > best.amount ? cur : best),
      { fullDay: 'None', dateKey: null, amount: 0 }
    );

    res.json({
      success: true,
      data: {
        startKey: week.startKey,
        endKey: week.endKey,
        weeklyTotal,
        transactionCount,
        averageDailyDeposit,
        highestSavingDay: highestDay,
        dailyBreakdown,
        transactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const today = parseISTKey(getTodayISTKey());
    const year = Number(req.query.year) || today.year;
    const month = Number(req.query.month) || today.month;

    const { startKey, endKey, daysInMonth } = getMonthRangeIST(year, month);
    const prevYear = month === 1 ? year - 1 : year;
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevRange = getMonthRangeIST(prevYear, prevMonth);

    const [currentAgg, prevAgg] = await Promise.all([
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: startKey, $lte: endKey } } },
        {
          $group: {
            _id: '$dateKey',
            amount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: prevRange.startKey, $lte: prevRange.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    const aggMap = new Map(currentAgg.map((item) => [item._id, item]));
    const mm = String(month).padStart(2, '0');

    const dailyBreakdown = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dd = String(day).padStart(2, '0');
      const dateKey = `${year}-${mm}-${dd}`;
      const found = aggMap.get(dateKey);
      dailyBreakdown.push({
        day,
        dateKey,
        label: `${dd}`,
        amount: found?.amount || 0,
        count: found?.count || 0,
      });
    }

    const monthlyTotal = dailyBreakdown.reduce((s, d) => s + d.amount, 0);
    const depositCount = dailyBreakdown.reduce((s, d) => s + d.count, 0);
    const activeDays = dailyBreakdown.filter((d) => d.amount > 0).length;
    const averageDailySavings = activeDays > 0 ? Math.round(monthlyTotal / activeDays) : 0;
    const highestSavingDay = dailyBreakdown.reduce(
      (best, cur) => (cur.amount > best.amount ? cur : best),
      { dateKey: null, amount: 0, day: null }
    );
    const previousMonthTotal = prevAgg[0]?.total || 0;

    res.json({
      success: true,
      data: {
        year,
        month,
        daysInMonth,
        monthlyTotal,
        previousMonthTotal,
        changePercent: pctChange(monthlyTotal, previousMonthTotal),
        depositCount,
        activeDays,
        averageDailySavings,
        highestSavingDay,
        dailyBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getYearlyReport = async (req, res, next) => {
  try {
    const today = parseISTKey(getTodayISTKey());
    const year = Number(req.query.year) || today.year;

    const { startKey, endKey } = getYearRangeIST(year);
    const prevRange = getYearRangeIST(year - 1);

    const [monthlyAgg, prevYearAgg] = await Promise.all([
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: startKey, $lte: endKey } } },
        {
          $group: {
            _id: { $substr: ['$dateKey', 0, 7] },
            amount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      SavingsTransaction.aggregate([
        { $match: { dateKey: { $gte: prevRange.startKey, $lte: prevRange.endKey } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const aggMap = new Map(monthlyAgg.map((m) => [m._id, m]));
    const months = monthNames.map((name, idx) => {
      const key = `${year}-${String(idx + 1).padStart(2, '0')}`;
      const found = aggMap.get(key);
      return {
        month: idx + 1,
        name,
        shortName: shortMonths[idx],
        amount: found?.amount || 0,
        count: found?.count || 0,
      };
    });

    const yearlyTotal = months.reduce((s, m) => s + m.amount, 0);
    const totalTransactions = months.reduce((s, m) => s + m.count, 0);
    const bestSavingMonth = months.reduce(
      (best, cur) => (cur.amount > best.amount ? cur : best),
      { name: 'None', shortName: '-', amount: 0, month: null }
    );
    const previousYearTotal = prevYearAgg[0]?.total || 0;

    res.json({
      success: true,
      data: {
        year,
        yearlyTotal,
        previousYearTotal,
        changePercent: pctChange(yearlyTotal, previousYearTotal),
        totalTransactions,
        bestSavingMonth,
        months,
      },
    });
  } catch (err) {
    next(err);
  }
};
