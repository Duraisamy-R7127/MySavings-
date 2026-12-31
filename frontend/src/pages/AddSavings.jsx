import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  IndianRupee,
} from 'lucide-react';
import { api } from '../utils/api';
import { formatIndianDate, formatINR, getTodayISTKey } from '../utils/format';
import { getTheme } from '../utils/themes';
import BoxIcon from '../components/BoxIcon';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

const QUICK_AMOUNTS = [10, 20, 50, 100, 200, 500, 1000];

export default function AddSavings() {
  const [boxes, setBoxes] = useState([]);
  const [loadingBoxes, setLoadingBoxes] = useState(true);

  const [amount, setAmount] = useState('');
  const [dateKey, setDateKey] = useState(getTodayISTKey());
  const [selectedBoxId, setSelectedBoxId] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadBoxes = async () => {
    try {
      const res = await api.getBoxes();
      const list = res.data || [];
      setBoxes(list);
      if (list.length > 0 && !selectedBoxId) {
        setSelectedBoxId(list[0]._id);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load accounts', 'error');
    } finally {
      setLoadingBoxes(false);
    }
  };

  useEffect(() => {
    loadBoxes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount < 1) {
      showToast('Please enter a valid amount of at least ₹1', 'error');
      return;
    }
    if (!selectedBoxId) {
      showToast('Please select Savings Box or Indian Bank', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createTransaction({
        amount: numAmount,
        date: dateKey,
        savingsBox: selectedBoxId,
        description,
      });
      setSuccessInfo({
        amount: numAmount,
        boxName: res.data?.savingsBox?.name || 'Account',
        dateKey,
      });
      setAmount('');
      setDescription('');
      showToast(`Deposited ${formatINR(numAmount)} to ${res.data?.savingsBox?.name}`, 'success');
      loadBoxes();
    } catch (err) {
      showToast(err.message || 'Failed to save transaction', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingBoxes) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <CardSkeleton className="h-32" />
        <CardSkeleton className="h-80" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Confirmation Banner */}
      <AnimatePresence>
        {successInfo && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fintech-card-elevated rounded-xl p-4 border-[#35B8A0]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#35B8A0]/15 border border-[#35B8A0]/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#35B8A0]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#35B8A0]">
                  Deposit Recorded • {formatIndianDate(successInfo.dateKey)}
                </p>
                <p className="text-sm font-bold text-[#F5F7FB] font-num">
                  +{formatINR(successInfo.amount)} added to {successInfo.boxName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-3.5 py-2 rounded-lg bg-[#171F2E] hover:bg-[#101522] border border-white/[0.08] text-xs font-semibold text-[#F5F7FB] inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Entry Card */}
      <form onSubmit={handleSubmit} className="fintech-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#F5F7FB]">
              Manual Savings Deposit
            </h3>
            <p className="text-xs text-[#778397] mt-0.5">
              Select Savings Box or Indian Bank and enter your deposit amount in ₹.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-[#202B3B] border border-white/[0.08] text-[11px] font-semibold text-[#A6B0C0]">
            INR (₹)
          </span>
        </div>

        {/* Amount Input */}
        <div className="p-5 rounded-xl bg-[#101522] border border-white/[0.08]">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#778397] mb-2">
            Deposit Amount (₹)
          </label>
          <div className="relative flex items-center">
            <IndianRupee className="w-7 h-7 text-[#5278F5] shrink-0 mr-2" />
            <input
              type="number"
              min="1"
              step="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent outline-none text-3xl sm:text-4xl font-bold text-[#F5F7FB] font-num placeholder:text-[#778397]/40"
            />
          </div>

          <div className="mt-4 pt-4 border-t border-white/[0.06]">
            <p className="text-[11px] text-[#778397] mb-2 font-medium">Quick Amount</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((val) => {
                const isSelected = Number(amount) === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(String(val))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-num transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#5278F5] text-white border border-[#5278F5]'
                        : 'bg-[#171F2E] hover:bg-[#202B3B] text-[#A6B0C0] hover:text-[#F5F7FB] border border-white/[0.08]'
                    }`}
                  >
                    {formatINR(val)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Fixed Two-Account Selector */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#778397] mb-2.5">
            Select Account (Required)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {boxes.map((box) => {
              const theme = getTheme(box.colorTheme);
              const active = selectedBoxId === box._id;
              return (
                <button
                  key={box._id}
                  type="button"
                  onClick={() => setSelectedBoxId(box._id)}
                  className={`p-4 rounded-xl border text-left transition flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-[#202B3B] border-[#5278F5] ring-1 ring-[#5278F5]/40'
                      : 'bg-[#101522]/60 border-white/[0.07] hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${theme.badgeBg} ${theme.borderAccent} ${theme.badgeText}`}
                    >
                      <BoxIcon name={box.icon} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F5F7FB] truncate">{box.name}</p>
                      <p className="text-xs text-[#778397] font-num">
                        Balance: {formatINR(box.currentBalance)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date & Description */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#778397] mb-1.5">
              Date (IST)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#778397] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg fintech-input text-xs font-medium"
              />
            </div>
            <p className="text-[11px] text-[#778397] mt-1">{formatIndianDate(dateKey)}</p>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#778397] mb-1.5">
              Note (Optional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-[#778397] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Cash saved / Bank transfer"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg fintech-input text-xs placeholder:text-[#778397]/60"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-[#5278F5] hover:bg-[#4368E0] active:scale-[0.995] text-white font-semibold text-sm transition disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {submitting
            ? 'Recording Deposit...'
            : amount && Number(amount) > 0
            ? `Confirm Deposit (${formatINR(Number(amount))})`
            : 'Add to Savings'}
        </button>
      </form>
    </div>
  );
}
