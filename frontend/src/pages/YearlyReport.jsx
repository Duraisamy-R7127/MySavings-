import React, { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Award, CalendarRange, Hash, Wallet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../utils/api';
import { formatINR, formatINRShort, getTodayISTKey } from '../utils/format';
import AnimatedCounter from '../components/AnimatedCounter';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

export default function YearlyReport() {
  const [todayYear] = getTodayISTKey().split('-').map(Number);
  const [year, setYear] = useState(todayYear);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getYearlyReport(year)
      .then((res) => {
        if (active) setReport(res.data);
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Failed to load yearly report', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [year, showToast]);

  const yearOptions = Array.from({ length: 6 }, (_, i) => todayYear - 3 + i);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} className="h-28" />
          ))}
        </div>
        <CardSkeleton className="h-80" />
      </div>
    );
  }

  if (!report) return null;

  const positive = report.changePercent >= 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-[#F5F7FB]">
            Yearly Report — {year}
          </h3>
          <p className="text-xs text-[#778397] mt-0.5">
            Annual January to December INR savings overview
          </p>
        </div>

        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="px-3.5 py-2 rounded-lg fintech-input text-xs font-semibold w-fit"
        >
          {yearOptions.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="fintech-card rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#E7B65C]" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#A6B0C0]">Yearly Total</span>
            <Wallet className="w-4 h-4 text-[#E7B65C]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F7FB]">
            <AnimatedCounter value={report.yearlyTotal} />
          </div>
          <div className="flex items-center gap-1 mt-2 text-[11px] font-semibold">
            <span className={positive ? 'text-[#35B8A0]' : 'text-[#F07878]'}>
              {positive ? <ArrowUpRight className="w-3.5 h-3.5 inline" /> : <ArrowDownRight className="w-3.5 h-3.5 inline" />}
              {positive ? `+${report.changePercent}%` : `${report.changePercent}%`}
            </span>
            <span className="text-[#778397]">vs {year - 1} ({formatINR(report.previousYearTotal)})</span>
          </div>
        </div>

        <div className="fintech-card rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#35B8A0]" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#A6B0C0]">Best Saving Month</span>
            <Award className="w-4 h-4 text-[#35B8A0]" />
          </div>
          <div className="text-xl font-bold text-[#F5F7FB]">
            {report.bestSavingMonth?.name || 'None'}
          </div>
          <p className="text-xs font-semibold text-[#35B8A0] font-num mt-1">
            {formatINR(report.bestSavingMonth?.amount || 0)}
          </p>
        </div>

        <div className="fintech-card rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#5278F5]" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#A6B0C0]">Total Deposits ({year})</span>
            <Hash className="w-4 h-4 text-[#5278F5]" />
          </div>
          <div className="text-2xl font-bold text-[#F5F7FB] font-num">
            {report.totalTransactions}
          </div>
          <p className="text-[11px] text-[#778397] mt-1">12-month manual deposit count</p>
        </div>
      </div>

      {/* 12-Month Bar Chart */}
      <div className="fintech-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <CalendarRange className="w-4.5 h-4.5 text-[#E7B65C]" />
          <h4 className="font-heading text-base font-bold text-[#F5F7FB]">
            January – December Savings ({year})
          </h4>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.months} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(245,247,251,0.06)" vertical={false} />
              <XAxis dataKey="shortName" stroke="#778397" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#778397" fontSize={11} tickFormatter={formatINRShort} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(245,247,251,0.04)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const m = payload[0].payload;
                  return (
                    <div className="fintech-card-elevated px-3.5 py-2.5 rounded-xl text-xs">
                      <p className="font-semibold text-[#F5F7FB]">
                        {m.name} {year}
                      </p>
                      <p className="text-sm font-bold text-[#E7B65C] font-num mt-0.5">
                        {formatINR(m.amount)}
                      </p>
                      <p className="text-[11px] text-[#778397]">
                        {m.count} {m.count === 1 ? 'deposit' : 'deposits'}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="amount" fill="#5278F5" radius={[6, 6, 0, 0]} maxBarSize={38} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 12-Month Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {report.months.map((m) => (
          <div key={m.month} className="fintech-card rounded-xl p-4">
            <p className="text-xs font-medium text-[#A6B0C0]">{m.name}</p>
            <p className="text-base font-bold text-[#F5F7FB] font-num mt-1">{formatINR(m.amount)}</p>
            <p className="text-[11px] text-[#778397] mt-0.5">{m.count} entries</p>
          </div>
        ))}
      </div>
    </div>
  );
}
