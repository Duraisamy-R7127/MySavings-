import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Calendar,
  CalendarCheck,
  Coins,
  Flame,
  Landmark,
  Layers,
  PiggyBank,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../utils/api';
import { formatIndianDate, formatINR, formatINRShort, getTodayISTKey, MONTH_NAMES } from '../utils/format';
import { getTheme } from '../utils/themes';
import AnimatedCounter from '../components/AnimatedCounter';
import BoxIcon from '../components/BoxIcon';
import EmptyState from '../components/EmptyState';
import { DashboardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

function DeltaBadge({ pct }) {
  const positive = pct >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
        positive
          ? 'bg-[#35B8A0]/12 text-[#35B8A0] border border-[#35B8A0]/25'
          : 'bg-[#F07878]/12 text-[#F07878] border border-[#F07878]/25'
      }`}
    >
      {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
      {positive ? `+${pct}%` : `${pct}%`}
    </span>
  );
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [boxes, setBoxes] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    const [y, m] = getTodayISTKey().split('-').map(Number);

    async function load() {
      try {
        const [dashRes, boxesRes, monthRes] = await Promise.all([
          api.getDashboard(),
          api.getBoxes(),
          api.getMonthlyReport(y, m),
        ]);
        if (!active) return;
        setDashboard(dashRes.data);
        setBoxes(boxesRes.data || []);
        setMonthlyReport(monthRes.data || null);
      } catch (err) {
        if (active) showToast(err.message || 'Failed to load dashboard', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading) return <DashboardSkeleton />;

  if (!dashboard) {
    return (
      <EmptyState
        title="Unable to connect to SAVEBOX API"
        description="Make sure the backend server and MongoDB are running, then refresh."
      />
    );
  }

  const { totalSavings, accountBalances, today, weekly, monthly, yearly, stats, recentTransactions } =
    dashboard;

  const savingsBoxBal = accountBalances?.savingsBox ?? 0;
  const indianBankBal = accountBalances?.indianBank ?? 0;

  const statCards = [
    {
      title: "Today's Savings",
      value: today.amount,
      sub: `${today.transactions} ${today.transactions === 1 ? 'transaction' : 'transactions'} today`,
      icon: Coins,
      accentHex: '#35B8A0',
      iconBg: 'bg-[#35B8A0]/12 border-[#35B8A0]/25 text-[#35B8A0]',
      badge: null,
    },
    {
      title: 'This Week',
      value: weekly.amount,
      sub: `vs ${formatINR(weekly.previousAmount)} last week`,
      icon: Calendar,
      accentHex: '#5278F5',
      iconBg: 'bg-[#5278F5]/12 border-[#5278F5]/25 text-[#5278F5]',
      badge: weekly.changePercent,
    },
    {
      title: 'This Month',
      value: monthly.amount,
      sub: `vs ${formatINR(monthly.previousAmount)} prev month`,
      icon: TrendingUp,
      accentHex: '#9270E8',
      iconBg: 'bg-[#9270E8]/12 border-[#9270E8]/25 text-[#9270E8]',
      badge: monthly.changePercent,
    },
    {
      title: `This Year (${yearly.year})`,
      value: yearly.amount,
      sub: `vs ${formatINR(yearly.previousAmount)} in ${yearly.year - 1}`,
      icon: Award,
      accentHex: '#E7B65C',
      iconBg: 'bg-[#E7B65C]/12 border-[#E7B65C]/25 text-[#E7B65C]',
      badge: yearly.changePercent,
    },
  ];

  const miniMetrics = [
    { label: 'Saving Days', value: stats.totalSavingDays, icon: CalendarCheck },
    { label: 'Avg Daily', value: formatINR(stats.averageDailySavings), icon: TrendingUp },
    {
      label: 'Best Day',
      value: formatINR(stats.highestSavingDay?.amount || 0),
      sub: stats.highestSavingDay?.dateKey ? formatIndianDate(stats.highestSavingDay.dateKey) : '—',
      icon: Flame,
    },
    { label: 'Highest Deposit', value: formatINR(stats.highestDeposit), icon: Award },
    { label: 'Fixed Accounts', value: '2', icon: Layers },
  ];

  return (
    <div className="space-y-6">
      {/* Main Balance Card with Savings Box & Indian Bank Breakdown */}
      <motion.section
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#171F2E] via-[#1B243B] to-[#1D284A] border border-white/[0.1] shadow-xl"
      >
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#5278F5]/10 blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#5278F5]/15 border border-[#5278F5]/30 flex items-center justify-center">
                <Landmark className="w-3.5 h-3.5 text-[#5278F5]" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A6B0C0]">
                Combined Total Savings
              </span>
            </div>

            <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F7FB]">
              <AnimatedCounter value={totalSavings} />
            </div>

            {/* Two Fixed Account Balances */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
              <div className="p-3.5 rounded-xl bg-[#101522]/70 border border-white/[0.08] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#35B8A0]/14 border border-[#35B8A0]/25 flex items-center justify-center shrink-0">
                  <PiggyBank className="w-4.5 h-4.5 text-[#35B8A0]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#A6B0C0]">Savings Box (Cash)</p>
                  <p className="text-base font-bold text-[#F5F7FB] font-num">
                    {formatINR(savingsBoxBal)}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#101522]/70 border border-white/[0.08] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#5278F5]/14 border border-[#5278F5]/25 flex items-center justify-center shrink-0">
                  <Landmark className="w-4.5 h-4.5 text-[#5278F5]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#A6B0C0]">Indian Bank</p>
                  <p className="text-base font-bold text-[#F5F7FB] font-num">
                    {formatINR(indianBankBal)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A6B0C0]">
              <div>
                <span className="text-[#778397]">Total Transactions: </span>
                <span className="font-semibold text-[#F5F7FB] font-num">
                  {stats.totalTransactions}
                </span>
              </div>
              <div>
                <span className="text-[#778397]">Total Saving Days: </span>
                <span className="font-semibold text-[#F5F7FB] font-num">
                  {stats.totalSavingDays}
                </span>
              </div>
            </div>
          </div>

          {/* Mini Sparkline + CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="h-28 w-full rounded-xl bg-[#101522]/55 border border-white/[0.06] p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-medium text-[#778397]">7-Day Trend</span>
                <span className="text-[11px] font-semibold text-[#64C9E8] font-num">
                  {formatINR(weekly.amount)}
                </span>
              </div>
              <div className="h-16 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekly.breakdown}>
                    <defs>
                      <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5278F5" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#5278F5" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#5278F5"
                      strokeWidth={2}
                      fill="url(#heroSpark)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Link
                to="/boxes"
                className="px-4 py-2 rounded-lg bg-[#202B3B] hover:bg-[#273447] border border-white/[0.08] text-xs font-semibold text-[#F5F7FB] transition"
              >
                View Accounts
              </Link>
              <Link
                to="/add"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] text-xs font-semibold text-white transition shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Savings
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4 Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className="fintech-card rounded-xl p-5 flex flex-col justify-between relative overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{ backgroundColor: card.accentHex }}
              />
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-[#A6B0C0]">{card.title}</span>
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${card.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="text-2xl font-bold text-[#F5F7FB] font-num">
                <AnimatedCounter value={card.value} />
              </div>

              <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-white/[0.06]">
                <span className="text-[11px] text-[#778397] truncate">{card.sub}</span>
                {card.badge !== null && <DeltaBadge pct={card.badge} />}
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Compact Metrics Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {miniMetrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="fintech-card rounded-xl px-4 py-3.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#202B3B] border border-white/[0.07] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-[#A6B0C0]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-[#778397] font-medium truncate">{m.label}</p>
                <p className="text-sm font-bold text-[#F5F7FB] font-num truncate">{m.value}</p>
                {m.sub && <p className="text-[10px] text-[#778397] truncate">{m.sub}</p>}
              </div>
            </div>
          );
        })}
      </section>

      {/* Analytics Section: Weekly Bar Chart + Monthly Line Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="fintech-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-heading text-base font-bold text-[#F5F7FB]">Weekly Savings</h3>
              <p className="text-xs text-[#778397]">
                {formatIndianDate(weekly.startKey)} – {formatIndianDate(weekly.endKey)}
              </p>
            </div>
            <Link to="/weekly" className="text-xs font-semibold text-[#5278F5] hover:underline">
              Details →
            </Link>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly.breakdown} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(245,247,251,0.06)" vertical={false} />
                <XAxis dataKey="day" stroke="#778397" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#778397" fontSize={11} tickFormatter={formatINRShort} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(245,247,251,0.04)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="fintech-card-elevated px-3 py-2 rounded-lg text-xs">
                        <p className="font-semibold text-[#F5F7FB]">{item.fullDay}</p>
                        <p className="text-[#778397] mb-1">{formatIndianDate(item.dateKey)}</p>
                        <p className="font-bold text-[#5278F5] font-num">{formatINR(item.amount)}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="amount" fill="#5278F5" radius={[6, 6, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="fintech-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-heading text-base font-bold text-[#F5F7FB]">
                Monthly Trajectory
              </h3>
              <p className="text-xs text-[#778397]">
                {monthlyReport ? `${MONTH_NAMES[monthlyReport.month - 1]} ${monthlyReport.year}` : 'Current Month'}
              </p>
            </div>
            <Link to="/monthly" className="text-xs font-semibold text-[#9270E8] hover:underline">
              Details →
            </Link>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={monthlyReport?.dailyBreakdown || []}
                margin={{ top: 6, right: 6, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(245,247,251,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="#778397" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#778397" fontSize={11} tickFormatter={formatINRShort} tickLine={false} axisLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="fintech-card-elevated px-3 py-2 rounded-lg text-xs">
                        <p className="text-[#A6B0C0] mb-0.5">{formatIndianDate(item.dateKey)}</p>
                        <p className="font-bold text-[#9270E8] font-num">{formatINR(item.amount)}</p>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#9270E8"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4, fill: '#9270E8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Account Distribution & Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 fintech-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-[#F5F7FB]">
              Account Distribution
            </h3>
            <Link to="/boxes" className="text-xs font-semibold text-[#5278F5] hover:underline">
              Details →
            </Link>
          </div>

          <div className="space-y-4">
            {boxes.map((box) => {
              const theme = getTheme(box.colorTheme);
              const share =
                totalSavings > 0
                  ? Math.round((box.currentBalance / totalSavings) * 100)
                  : 0;

              return (
                <div key={box._id} className="p-3.5 rounded-xl bg-[#101522] border border-white/[0.06] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center ${theme.badgeBg} ${theme.borderAccent} ${theme.badgeText}`}
                      >
                        <BoxIcon name={box.icon} className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-semibold text-[#F5F7FB]">{box.name}</span>
                    </div>
                    <span className="font-bold text-[#F5F7FB] font-num">
                      {formatINR(box.currentBalance)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#171F2E] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${share}%`,
                        backgroundColor: theme.hex,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[#778397]">
                    <span>{box.transactionCount} deposits</span>
                    <span className="font-num">{share}% of total</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 fintech-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-[#F5F7FB]">
              Recent Transactions
            </h3>
            <Link to="/history" className="text-xs font-semibold text-[#5278F5] hover:underline">
              View All →
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="text-xs text-[#778397] py-8 text-center">
              No deposits recorded yet. Use <span className="text-[#F5F7FB] font-semibold">Add Savings</span> to deposit into Savings Box or Indian Bank.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {recentTransactions.map((tx) => {
                const theme = getTheme(tx.savingsBox?.colorTheme);
                return (
                  <div
                    key={tx._id}
                    className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${theme.badgeBg} ${theme.borderAccent} ${theme.badgeText}`}
                      >
                        <BoxIcon name={tx.savingsBox?.icon} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#F5F7FB] truncate">
                          {tx.savingsBox?.name || 'Savings Box'}
                        </p>
                        <p className="text-xs text-[#778397] truncate">
                          {formatIndianDate(tx.dateKey)}
                          {tx.description ? ` • ${tx.description}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#35B8A0] font-num shrink-0">
                      +{formatINR(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
