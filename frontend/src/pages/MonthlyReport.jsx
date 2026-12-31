import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, Landmark } from 'lucide-react';
import { api } from '../utils/api';
import { formatINR, getTodayISTKey, MONTH_NAMES, SHORT_MONTH_NAMES } from '../utils/format';
import AnimatedCounter from '../components/AnimatedCounter';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayNameFromKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return WEEKDAY_NAMES[dt.getUTCDay()];
}

export default function MonthlyReport() {
  const todayKey = getTodayISTKey();
  const [todayYear, todayMonth] = todayKey.split('-').map(Number);

  const [year, setYear] = useState(todayYear);
  const [month, setMonth] = useState(todayMonth);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getMonthlyReport(year, month)
      .then((res) => {
        if (active) setReport(res.data);
      })
      .catch((err) => {
        if (active) {
          const msg = err.message || 'Failed to load monthly savings';
          setError(msg);
          showToast(msg, 'error');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [year, month, showToast]);

  const goPrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goCurrentMonth = () => {
    setYear(todayYear);
    setMonth(todayMonth);
  };

  const goNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const yearOptions = Array.from({ length: 7 }, (_, i) => todayYear - 3 + i);
  const isCurrentMonth = year === todayYear && month === todayMonth;

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton className="h-24" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3.5">
          {Array.from({ length: 14 }).map((_, i) => (
            <CardSkeleton key={i} className="h-30" />
          ))}
        </div>
        <CardSkeleton className="h-28" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Unable to Load Monthly Analytics"
        description={error || 'Please ensure the backend server and MongoDB are connected.'}
      />
    );
  }

  const days = report.dailyBreakdown || [];
  const monthlyTotal = days.reduce((sum, d) => sum + (d.amount || 0), 0);
  const shortMonth = SHORT_MONTH_NAMES[month - 1];

  return (
    <div className="space-y-6">
      {/* Elegant Monthly Header */}
      <div className="fintech-card rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#35B8A0]/12 border border-[#35B8A0]/25 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5 text-[#35B8A0]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-heading text-xl font-bold text-[#F5F7FB]">
                Monthly Analytics
              </h3>
              <span className="px-2.5 py-0.5 rounded-md bg-[#E7B65C]/12 border border-[#E7B65C]/25 text-xs font-semibold text-[#E7B65C]">
                {MONTH_NAMES[month - 1]} {year}
              </span>
            </div>
            <p className="text-xs text-[#778397] mt-0.5">
              Track your monthly savings activity.
            </p>
          </div>
        </div>

        {/* Month Selector + Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-lg fintech-input text-xs font-semibold"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Select Year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3 py-2 rounded-lg fintech-input text-xs font-semibold"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <div className="h-5 w-px bg-white/[0.08] mx-0.5 hidden sm:block" />

          <button
            onClick={goPrevMonth}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#101522] hover:bg-[#202B3B] border border-white/[0.08] text-xs font-medium text-[#A6B0C0] hover:text-[#F5F7FB] transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous Month
          </button>

          <button
            onClick={goCurrentMonth}
            disabled={isCurrentMonth}
            className={`px-3 py-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              isCurrentMonth
                ? 'bg-[#35B8A0]/12 border-[#35B8A0]/30 text-[#35B8A0]'
                : 'bg-[#101522] hover:bg-[#202B3B] border-white/[0.08] text-[#F5F7FB]'
            }`}
          >
            Current Month
          </button>

          <button
            onClick={goNextMonth}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#101522] hover:bg-[#202B3B] border border-white/[0.08] text-xs font-medium text-[#A6B0C0] hover:text-[#F5F7FB] transition cursor-pointer"
          >
            Next Month
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Monthly Calendar Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3.5">
        {days.map((d) => {
          const isToday = d.dateKey === todayKey;
          const hasDeposit = d.amount > 0;
          const dayName = getDayNameFromKey(d.dateKey);
          const dateNum = String(d.day).padStart(2, '0');

          return (
            <motion.div
              key={d.dateKey}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.15 }}
              className={`rounded-xl p-4 flex flex-col justify-between relative overflow-hidden min-h-[116px] transition-colors ${
                hasDeposit
                  ? 'bg-[#171F2E] border border-[#35B8A0]/35 shadow-lg shadow-black/25'
                  : 'bg-[#141B29] border border-white/[0.06] hover:border-white/[0.14]'
              } ${isToday ? 'ring-1 ring-[#E7B65C]/60' : ''}`}
            >
              {/* Subtle top accent bar */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{
                  backgroundColor: hasDeposit
                    ? '#35B8A0'
                    : isToday
                    ? '#E7B65C'
                    : 'rgba(245, 247, 251, 0.05)',
                }}
              />

              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-heading text-xl font-bold text-[#F5F7FB] font-num">
                      {dateNum}
                    </span>
                    <span className="text-[11px] font-medium text-[#778397]">{shortMonth}</span>
                  </div>
                  <p className="text-[11px] text-[#778397] mt-0.5">{dayName}</p>
                </div>

                {isToday ? (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-[#E7B65C]/15 text-[#E7B65C] border border-[#E7B65C]/30">
                    Today
                  </span>
                ) : (
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      hasDeposit ? 'bg-[#35B8A0]' : 'bg-[#778397]/25'
                    }`}
                  />
                )}
              </div>

              <div className="pt-3 mt-3 border-t border-white/[0.06]">
                <p
                  className={`text-base font-bold font-num ${
                    hasDeposit ? 'text-[#35B8A0]' : 'text-[#778397]'
                  }`}
                >
                  {formatINR(d.amount)}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Large Premium Monthly Total Card */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#171F2E] via-[#16232D] to-[#13292B] border border-[#35B8A0]/30 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#35B8A0]/15 border border-[#35B8A0]/30 flex items-center justify-center shrink-0">
            <Landmark className="w-6 h-6 text-[#35B8A0]" />
          </div>
          <div>
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#E7B65C]/12 text-[#E7B65C] border border-[#E7B65C]/25 mb-1">
              {MONTH_NAMES[month - 1]} {year}
            </span>
            <h4 className="font-heading text-sm sm:text-base font-bold uppercase tracking-wider text-[#F5F7FB]">
              Total Savings Deposited
            </h4>
          </div>
        </div>

        <div className="text-3xl sm:text-4xl font-bold text-[#35B8A0]">
          <AnimatedCounter value={monthlyTotal} duration={350} />
        </div>
      </motion.div>
    </div>
  );
}
