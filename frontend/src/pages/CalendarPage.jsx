import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Coins } from 'lucide-react';
import { api } from '../utils/api';
import { formatIndianDate, formatINR, getTodayISTKey, MONTH_NAMES } from '../utils/format';
import { getTheme } from '../utils/themes';
import BoxIcon from '../components/BoxIcon';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarPage() {
  const todayKey = getTodayISTKey();
  const [todayYear, todayMonth] = todayKey.split('-').map(Number);

  const [year, setYear] = useState(todayYear);
  const [month, setMonth] = useState(todayMonth);
  const [calendarData, setCalendarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const { showToast } = useToast();

  const smallThreshold = Number(localStorage.getItem('savebox_small_threshold')) || 500;
  const highThreshold = Number(localStorage.getItem('savebox_high_threshold')) || 2000;

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getCalendar(year, month)
      .then((res) => {
        if (active) setCalendarData(res.data);
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Failed to load calendar', 'error');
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

  const goNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const daysInMonth = calendarData?.daysInMonth || new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstJsDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leadingEmpty = firstJsDay === 0 ? 6 : firstJsDay - 1;

  const dayMap = calendarData?.days || {};
  const selectedDayInfo = dayMap[selectedDateKey] || {
    dateKey: selectedDateKey,
    totalAmount: 0,
    count: 0,
    transactions: [],
  };

  const getIndicatorStyle = (amount) => {
    if (!amount || amount <= 0) {
      return {
        bg: 'bg-[#101522]/60 border-white/[0.06] hover:border-white/15',
        dot: 'bg-[#778397]/40',
        text: 'text-[#778397]',
      };
    }
    if (amount >= highThreshold) {
      return {
        bg: 'bg-[#9270E8]/12 border-[#9270E8]/35 hover:border-[#9270E8]/60',
        dot: 'bg-[#9270E8]',
        text: 'text-[#9270E8]',
      };
    }
    if (amount < smallThreshold) {
      return {
        bg: 'bg-[#E7B65C]/12 border-[#E7B65C]/35 hover:border-[#E7B65C]/60',
        dot: 'bg-[#E7B65C]',
        text: 'text-[#E7B65C]',
      };
    }
    return {
      bg: 'bg-[#35B8A0]/12 border-[#35B8A0]/35 hover:border-[#35B8A0]/60',
      dot: 'bg-[#35B8A0]',
      text: 'text-[#35B8A0]',
    };
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      {/* Calendar Grid */}
      <div className="xl:col-span-2 fintech-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#5278F5]/15 border border-[#5278F5]/30 flex items-center justify-center">
              <CalendarDays className="w-4.5 h-4.5 text-[#5278F5]" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-[#F5F7FB]">
                {MONTH_NAMES[month - 1]} {year}
              </h3>
              <p className="text-xs text-[#778397]">Select a date to inspect INR deposits</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goPrevMonth}
              className="p-2 rounded-lg bg-[#202B3B] hover:bg-[#273447] border border-white/[0.08] text-[#A6B0C0] hover:text-white transition cursor-pointer"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setYear(todayYear);
                setMonth(todayMonth);
                setSelectedDateKey(todayKey);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#202B3B] hover:bg-[#273447] border border-white/[0.08] text-xs font-semibold text-[#F5F7FB] transition cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={goNextMonth}
              className="p-2 rounded-lg bg-[#202B3B] hover:bg-[#273447] border border-white/[0.08] text-[#A6B0C0] hover:text-white transition cursor-pointer"
              aria-label="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] mb-5 px-3.5 py-2.5 rounded-xl bg-[#101522] border border-white/[0.06]">
          <span className="flex items-center gap-1.5 text-[#A6B0C0] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#35B8A0]" /> Savings Deposited
          </span>
          <span className="flex items-center gap-1.5 text-[#A6B0C0] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#E7B65C]" /> Small (&lt; {formatINR(smallThreshold)})
          </span>
          <span className="flex items-center gap-1.5 text-[#A6B0C0] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#9270E8]" /> Higher (&ge; {formatINR(highThreshold)})
          </span>
          <span className="flex items-center gap-1.5 text-[#778397] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#778397]/40" /> No Savings
          </span>
        </div>

        {loading ? (
          <CardSkeleton className="h-96" />
        ) : (
          <div>
            <div className="grid grid-cols-7 gap-2 mb-2">
              {WEEKDAYS.map((d) => (
                <div key={d} className="text-center text-[11px] font-semibold text-[#778397] py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: leadingEmpty }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-18 sm:h-22 rounded-xl bg-[#101522]/30" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const mm = String(month).padStart(2, '0');
                const dd = String(day).padStart(2, '0');
                const dateKey = `${year}-${mm}-${dd}`;
                const info = dayMap[dateKey];
                const amount = info?.totalAmount || 0;
                const style = getIndicatorStyle(amount);
                const isSelected = selectedDateKey === dateKey;
                const isToday = todayKey === dateKey;

                return (
                  <button
                    key={dateKey}
                    onClick={() => setSelectedDateKey(dateKey)}
                    className={`h-18 sm:h-22 rounded-xl p-2 border text-left flex flex-col justify-between transition cursor-pointer ${
                      style.bg
                    } ${isSelected ? 'ring-1.5 ring-[#5278F5] border-[#5278F5]' : ''}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs font-semibold ${
                          isToday
                            ? 'px-1.5 py-0.5 rounded bg-[#5278F5] text-white'
                            : 'text-[#F5F7FB]'
                        }`}
                      >
                        {day}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    </div>

                    <div className="w-full overflow-hidden">
                      {amount > 0 ? (
                        <p className={`text-[11px] font-bold font-num truncate ${style.text}`}>
                          {formatINR(amount)}
                        </p>
                      ) : (
                        <p className="text-[10px] text-[#778397]/60">₹0</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Selected Date Details */}
      <div className="fintech-card rounded-2xl p-6 flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5278F5]">
              Selected Date
            </p>
            <h4 className="font-heading text-lg font-bold text-[#F5F7FB] mt-0.5">
              {formatIndianDate(selectedDateKey)}
            </h4>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#202B3B] border border-white/[0.08] flex items-center justify-center">
            <Coins className="w-4.5 h-4.5 text-[#35B8A0]" />
          </div>
        </div>

        <div className="my-4 p-4 rounded-xl bg-[#101522] border border-white/[0.07]">
          <p className="text-xs text-[#778397]">Total Deposited</p>
          <p className="text-2xl font-bold text-[#F5F7FB] font-num mt-1">
            {formatINR(selectedDayInfo.totalAmount)}
          </p>
          <p className="text-[11px] text-[#A6B0C0] mt-1">
            {selectedDayInfo.count} {selectedDayInfo.count === 1 ? 'transaction' : 'transactions'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06]">
          {selectedDayInfo.transactions.length === 0 ? (
            <p className="text-xs text-[#778397] text-center py-8">
              No manual deposits recorded on {formatIndianDate(selectedDateKey)}.
            </p>
          ) : (
            selectedDayInfo.transactions.map((tx) => {
              const theme = getTheme(tx.savingsBox?.colorTheme);
              return (
                <div key={tx._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${theme.badgeBg} ${theme.borderAccent} ${theme.badgeText}`}
                    >
                      <BoxIcon name={tx.savingsBox?.icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F5F7FB] truncate">
                        {tx.savingsBox?.name || 'Savings Box'}
                      </p>
                      <p className="text-[11px] text-[#778397] truncate">
                        {tx.description || 'Manual deposit'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#35B8A0] font-num shrink-0">
                    +{formatINR(tx.amount)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
