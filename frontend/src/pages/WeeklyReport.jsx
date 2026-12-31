import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, Coins, Landmark } from 'lucide-react';
import { api } from '../utils/api';
import { formatIndianDate, formatINR, getTodayISTKey } from '../utils/format';
import AnimatedCounter from '../components/AnimatedCounter';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

const DAY_ACCENTS = [
  '#5278F5', // Monday - Royal Blue
  '#35B8A0', // Tuesday - Premium Teal
  '#9270E8', // Wednesday - Elegant Violet
  '#E7B65C', // Thursday - Warm Gold
  '#64C9E8', // Friday - Ice Cyan
  '#F07878', // Saturday - Soft Coral
  '#5278F5', // Sunday - Royal Blue
];

function shiftDateKey(key, deltaDays) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export default function WeeklyReport() {
  const todayKey = getTodayISTKey();
  const [anchorKey, setAnchorKey] = useState(todayKey);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getWeeklyReport(anchorKey)
      .then((res) => {
        if (active) setReport(res.data);
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Failed to load weekly savings', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [anchorKey, showToast]);

  if (loading) {
    return (
      <div className="space-y-5">
        <CardSkeleton className="h-14" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <CardSkeleton key={i} className="h-36" />
          ))}
        </div>
        <CardSkeleton className="h-28" />
      </div>
    );
  }

  if (!report) return null;

  const days = report.dailyBreakdown || [];
  const weeklyTotal = days.reduce((sum, d) => sum + (d.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header + Week Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-[#F5F7FB]">Weekly Savings</h3>
          <p className="text-xs text-[#778397] mt-0.5">
            {formatIndianDate(report.startKey)} – {formatIndianDate(report.endKey)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAnchorKey((k) => shiftDateKey(k, -7))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#171F2E] hover:bg-[#202B3B] border border-white/[0.08] text-xs font-medium text-[#A6B0C0] hover:text-white transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous Week
          </button>
          <button
            onClick={() => setAnchorKey(todayKey)}
            className="px-3.5 py-2 rounded-lg bg-[#171F2E] hover:bg-[#202B3B] border border-white/[0.08] text-xs font-semibold text-[#F5F7FB] transition cursor-pointer"
          >
            This Week
          </button>
          <button
            onClick={() => setAnchorKey((k) => shiftDateKey(k, 7))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#171F2E] hover:bg-[#202B3B] border border-white/[0.08] text-xs font-medium text-[#A6B0C0] hover:text-white transition cursor-pointer"
          >
            Next Week
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 7 Daily Cards: Mobile 2 per row, Desktop 4 in row 1 + 3 in row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-4">
        {days.map((item, idx) => {
          const accent = DAY_ACCENTS[idx % DAY_ACCENTS.length];
          const isToday = item.dateKey === todayKey;
          const hasDeposit = item.amount > 0;
          const colSpanClass = idx < 4 ? 'lg:col-span-3' : 'lg:col-span-4';

          return (
            <motion.div
              key={item.dateKey}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className={`col-span-1 ${colSpanClass} fintech-card rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden ${
                isToday ? 'ring-1 ring-[#5278F5]/50' : ''
              }`}
            >
              <div
                className="absolute top-0 left-0 right-0 h-[2.5px]"
                style={{ backgroundColor: accent }}
              />

              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-heading text-sm font-bold text-[#F5F7FB]">
                      {item.fullDay}
                    </h4>
                    {isToday && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#5278F5]/20 text-[#5278F5]">
                        Today
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#778397] mt-0.5">
                    {formatIndianDate(item.dateKey)}
                  </p>
                </div>

                <div
                  className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${accent}1A`,
                    borderColor: `${accent}40`,
                    color: accent,
                  }}
                >
                  {hasDeposit ? (
                    <Coins className="w-4 h-4" />
                  ) : (
                    <CalendarDays className="w-4 h-4" />
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-white/[0.06]">
                <p
                  className={`text-xl sm:text-2xl font-bold font-num ${
                    hasDeposit ? 'text-[#F5F7FB]' : 'text-[#778397]'
                  }`}
                >
                  {formatINR(item.amount)}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Prominent Weekly Total Card */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-[#171F2E] via-[#1B243B] to-[#1D284A] border border-white/[0.1] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#5278F5]/15 border border-[#5278F5]/30 flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5 text-[#5278F5]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#A6B0C0]">
              THIS WEEK&apos;S TOTAL SAVINGS
            </p>
            <p className="text-xs text-[#778397] mt-0.5">
              {formatIndianDate(report.startKey)} – {formatIndianDate(report.endKey)}
            </p>
          </div>
        </div>

        <div className="text-3xl sm:text-4xl font-bold text-[#F5F7FB]">
          <AnimatedCounter value={weeklyTotal} duration={350} />
        </div>
      </motion.div>
    </div>
  );
}
