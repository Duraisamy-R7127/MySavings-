import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Plus, X } from 'lucide-react';
import { api } from '../utils/api';
import { formatIndianDate, formatINR } from '../utils/format';
import { getTheme } from '../utils/themes';
import AnimatedCounter from '../components/AnimatedCounter';
import BoxIcon from '../components/BoxIcon';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

export default function SavingsBoxes() {
  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyBox, setHistoryBox] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    api
      .getBoxes()
      .then((res) => {
        if (active) setBoxes(res.data || []);
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Failed to load accounts', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const openHistory = async (box) => {
    setHistoryBox({ ...box, transactions: [] });
    setLoadingHistory(true);
    try {
      const res = await api.getBox(box._id);
      setHistoryBox(res.data);
    } catch (err) {
      showToast(err.message || 'Failed to load deposit history', 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <CardSkeleton className="h-60" />
        <CardSkeleton className="h-60" />
      </div>
    );
  }

  const combinedTotal = boxes.reduce((s, b) => s + (b.currentBalance || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-[#F5F7FB]">Savings Accounts</h3>
          <p className="text-xs text-[#778397] mt-0.5">
            Your two dedicated accounts: physical Savings Box and Indian Bank. Combined:{' '}
            <span className="text-[#F5F7FB] font-semibold font-num">
              {formatINR(combinedTotal)}
            </span>
          </p>
        </div>
        <Link
          to="/add"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] text-white font-semibold text-xs transition shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Deposit (₹)
        </Link>
      </div>

      {/* Exactly Two Fixed Cards: Savings Box & Indian Bank */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {boxes.map((box) => {
          const theme = getTheme(box.colorTheme);

          return (
            <motion.div
              key={box._id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className="fintech-card rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 right-0 h-[3px]"
                style={{ backgroundColor: theme.hex }}
              />

              <div>
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${theme.badgeBg} ${theme.borderAccent} ${theme.badgeText}`}
                    >
                      <BoxIcon name={box.icon} className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-lg font-bold text-[#F5F7FB] truncate">
                        {box.name}
                      </h4>
                      <p className="text-xs text-[#778397]">
                        {box.accountType === 'savings_box'
                          ? 'Physical cash savings'
                          : 'Indian Bank account deposits'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => openHistory(box)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202B3B] hover:bg-[#273447] border border-white/[0.08] text-xs font-semibold text-[#F5F7FB] transition cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#A6B0C0]" />
                    History
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#101522] border border-white/[0.06] mb-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#778397]">
                    Current Balance
                  </p>
                  <div className="text-3xl font-bold text-[#F5F7FB] mt-1">
                    <AnimatedCounter value={box.currentBalance} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs text-[#778397]">
                <span>
                  {box.transactionCount} {box.transactionCount === 1 ? 'deposit' : 'deposits'}
                </span>
                <span>
                  Last deposit:{' '}
                  <span className="text-[#A6B0C0] font-medium">
                    {box.lastDepositDateKey ? formatIndianDate(box.lastDepositDateKey) : 'None yet'}
                  </span>
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Account Deposit History Modal */}
      <AnimatePresence>
        {historyBox && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistoryBox(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative w-full max-w-lg fintech-card-elevated rounded-2xl p-6 max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#F5F7FB]">
                    {historyBox.name} — Deposit History
                  </h3>
                  <p className="text-xs text-[#778397] font-num">
                    Current Balance: {formatINR(historyBox.currentBalance)}
                  </p>
                </div>
                <button
                  onClick={() => setHistoryBox(null)}
                  className="p-1.5 rounded-lg text-[#778397] hover:text-[#F5F7FB]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06] mt-2 pr-1">
                {loadingHistory ? (
                  <CardSkeleton className="h-24 mt-3" />
                ) : !historyBox.transactions?.length ? (
                  <p className="text-xs text-[#778397] text-center py-8">
                    No deposits recorded in {historyBox.name} yet.
                  </p>
                ) : (
                  historyBox.transactions.map((tx) => (
                    <div key={tx._id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#F5F7FB]">
                          {formatIndianDate(tx.dateKey)}
                        </p>
                        <p className="text-[11px] text-[#778397]">
                          {tx.description || 'Manual deposit'}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#35B8A0] font-num">
                        +{formatINR(tx.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
