import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Filter,
  History,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { formatIndianDate, formatINR, MONTH_NAMES } from '../utils/format';
import { getTheme } from '../utils/themes';
import BoxIcon from '../components/BoxIcon';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalCount: 0,
    filteredTotalAmount: 0,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [boxId, setBoxId] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [editingTx, setEditingTx] = useState(null);
  const [editForm, setEditForm] = useState({ amount: '', date: '', savingsBox: '', description: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    api
      .getBoxes()
      .then((res) => setBoxes(res.data || []))
      .catch(() => {});
  }, []);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.getTransactions({
        search,
        boxId,
        month,
        year,
        startDate,
        endDate,
        sortBy,
        sortOrder,
        page,
        limit: 12,
      });
      setTransactions(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, totalCount: 0, filteredTotalAmount: 0 });
    } catch (err) {
      showToast(err.message || 'Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, boxId, month, year, startDate, endDate, sortBy, sortOrder, page]);

  const openEdit = (tx) => {
    setEditingTx(tx);
    setEditForm({
      amount: String(tx.amount),
      date: tx.dateKey,
      savingsBox: tx.savingsBox?._id || '',
      description: tx.description || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const num = Number(editForm.amount);
    if (!Number.isFinite(num) || num < 1) {
      showToast('Amount must be at least ₹1', 'error');
      return;
    }
    setSavingEdit(true);
    try {
      await api.updateTransaction(editingTx._id, {
        amount: num,
        date: editForm.date,
        savingsBox: editForm.savingsBox,
        description: editForm.description,
      });
      showToast('Transaction updated', 'success');
      setEditingTx(null);
      loadTransactions();
    } catch (err) {
      showToast(err.message || 'Failed to update transaction', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteTransaction(deleteTarget._id);
      showToast('Transaction deleted', 'success');
      setDeleteTarget(null);
      loadTransactions();
    } catch (err) {
      showToast(err.message || 'Failed to delete transaction', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setBoxId('');
    setMonth('');
    setYear('');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setSortOrder('desc');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-[#F5F7FB]">Transaction History</h3>
          <p className="text-xs text-[#778397] mt-0.5">
            {pagination.totalCount} records • Filtered Total:{' '}
            <span className="text-[#35B8A0] font-semibold font-num">
              {formatINR(pagination.filteredTotalAmount)}
            </span>
          </p>
        </div>
        <button
          onClick={resetFilters}
          className="px-3.5 py-2 rounded-lg bg-[#171F2E] hover:bg-[#202B3B] border border-white/[0.08] text-xs font-semibold text-[#A6B0C0] hover:text-white transition w-fit cursor-pointer"
        >
          Reset Filters
        </button>
      </div>

      {/* Filters */}
      <div className="fintech-card rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
          <Filter className="w-3.5 h-3.5 text-[#5278F5]" /> Filter &amp; Sort
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search note or box..."
              className="w-full pl-9 pr-3 py-2 rounded-lg fintech-input text-xs"
            />
          </div>

          <select
            value={boxId}
            onChange={(e) => {
              setBoxId(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg fintech-input text-xs"
          >
            <option value="">All Savings Boxes</option>
            {boxes.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              if (e.target.value && !year) setYear(String(new Date().getFullYear()));
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg fintech-input text-xs"
          >
            <option value="">All Months</option>
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg fintech-input text-xs"
            >
              <option value="date">Sort by Date</option>
              <option value="amount">Sort by Amount</option>
            </select>
            <button
              onClick={() => setSortOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
              title="Toggle Sort Direction"
              className="p-2 rounded-lg bg-[#101522] border border-white/[0.1] text-[#A6B0C0] hover:text-white transition cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-[#778397] mb-1">From Date (IST)</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg fintech-input text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#778397] mb-1">To Date (IST)</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg fintech-input text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#778397] mb-1">Year</label>
            <input
              type="number"
              placeholder="e.g. 2026"
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg fintech-input text-xs"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <CardSkeleton className="h-72" />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Matching Transactions"
          description="Try adjusting your filters or record a new manual INR deposit."
        />
      ) : (
        <div className="fintech-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#778397] bg-[#101522]/50">
                  <th className="py-3.5 px-5 font-semibold">Date</th>
                  <th className="py-3.5 px-5 font-semibold">Savings Box</th>
                  <th className="py-3.5 px-5 font-semibold">Description</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Amount</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {transactions.map((tx) => {
                  const theme = getTheme(tx.savingsBox?.colorTheme);
                  return (
                    <tr key={tx._id} className="hover:bg-[#202B3B]/45 transition">
                      <td className="py-3.5 px-5 font-medium text-[#F5F7FB] whitespace-nowrap">
                        {formatIndianDate(tx.dateKey)}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${theme.badgeBg} ${theme.borderAccent} ${theme.badgeText}`}
                          >
                            <BoxIcon name={tx.savingsBox?.icon} className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-semibold text-[#F5F7FB]">
                            {tx.savingsBox?.name || 'Deleted Box'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-[#A6B0C0] max-w-xs truncate">
                        {tx.description || '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold text-[#35B8A0] font-num whitespace-nowrap">
                        +{formatINR(tx.amount)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(tx)}
                            className="p-1.5 rounded-lg text-[#778397] hover:text-[#F5F7FB] hover:bg-[#202B3B] transition"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(tx)}
                            className="p-1.5 rounded-lg text-[#778397] hover:text-[#F07878] hover:bg-[#F07878]/10 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-5 py-3.5 border-t border-white/[0.07] flex items-center justify-between">
            <p className="text-xs text-[#778397]">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-[#202B3B] hover:bg-[#273447] disabled:opacity-35 text-[#F5F7FB] transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="p-1.5 rounded-lg bg-[#202B3B] hover:bg-[#273447] disabled:opacity-35 text-[#F5F7FB] transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editingTx && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingTx(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.form
              onSubmit={handleEditSubmit}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-md fintech-card-elevated rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <h3 className="font-heading text-base font-bold text-[#F5F7FB]">Edit Transaction</h3>
                <button
                  type="button"
                  onClick={() => setEditingTx(null)}
                  className="p-1.5 rounded-lg text-[#778397] hover:text-[#F5F7FB]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={editForm.amount}
                  onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm font-num"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1">
                  Date (IST)
                </label>
                <input
                  type="date"
                  required
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1">
                  Savings Box
                </label>
                <select
                  value={editForm.savingsBox}
                  onChange={(e) => setEditForm({ ...editForm, savingsBox: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm"
                >
                  {boxes.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingEdit}
                className="w-full py-3 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] font-semibold text-sm text-white cursor-pointer disabled:opacity-50 transition"
              >
                {savingEdit ? 'Updating...' : 'Save Changes'}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Transaction?"
        message={`Remove ${formatINR(deleteTarget?.amount || 0)} from ${formatIndianDate(
          deleteTarget?.dateKey
        )}? All box balances and analytics will update immediately.`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
