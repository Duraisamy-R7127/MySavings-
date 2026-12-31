import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Edit3, Plus, Target, Trash2, X } from 'lucide-react';
import { api } from '../utils/api';
import { formatIndianDate, formatINR } from '../utils/format';
import { BOX_COLOR_THEMES, getTheme } from '../utils/themes';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

const GOAL_TYPES = [
  { value: 'daily', label: 'Daily Target' },
  { value: 'weekly', label: 'Weekly Target' },
  { value: 'monthly', label: 'Monthly Target' },
  { value: 'yearly', label: 'Yearly Target' },
  { value: 'custom', label: 'Custom Range Target' },
];

const INITIAL_GOAL = {
  title: '',
  type: 'monthly',
  targetAmount: '',
  startDateKey: '',
  endDateKey: '',
  colorTheme: 'premium-teal',
  savingsBox: '',
};

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(INITIAL_GOAL);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const loadData = async () => {
    try {
      const [gRes, bRes] = await Promise.all([api.getGoals(), api.getBoxes()]);
      setGoals(gRes.data || []);
      setBoxes(bRes.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load goals', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditingGoal(null);
    setForm(INITIAL_GOAL);
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      type: goal.type,
      targetAmount: String(goal.targetAmount),
      startDateKey: goal.startDateKey || '',
      endDateKey: goal.endDateKey || '',
      colorTheme: goal.colorTheme || 'premium-teal',
      savingsBox: goal.savingsBox?._id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const target = Number(form.targetAmount);
    if (!form.title.trim() || !Number.isFinite(target) || target < 1) {
      showToast('Please enter a valid title and target in ₹', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        type: form.type,
        targetAmount: target,
        colorTheme: form.colorTheme,
        savingsBox: form.savingsBox || null,
        startDateKey: form.type === 'custom' ? form.startDateKey || null : null,
        endDateKey: form.type === 'custom' ? form.endDateKey || null : null,
      };
      if (editingGoal) {
        await api.updateGoal(editingGoal._id, payload);
        showToast('Savings goal updated', 'success');
      } else {
        await api.createGoal(payload);
        showToast('Savings goal created', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to save goal', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteGoal(deleteTarget._id);
      showToast('Goal deleted', 'success');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to delete goal', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} className="h-48" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-[#F5F7FB]">Savings Goals</h3>
          <p className="text-xs text-[#778397] mt-0.5">
            Track Daily, Weekly, Monthly, Yearly, or Custom INR targets from real deposits.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] text-white font-semibold text-xs transition cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No Savings Goals Yet"
          description="Set a Daily, Weekly, Monthly, Yearly, or Custom INR target to monitor your savings discipline."
          action={
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] font-semibold text-xs text-white cursor-pointer transition"
            >
              <Plus className="w-4 h-4" /> Set First Goal
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const theme = getTheme(goal.colorTheme);
            const completed = goal.progressPercentage >= 100;
            return (
              <motion.div
                key={goal._id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.15 }}
                className="fintech-card rounded-2xl p-5 relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-[2.5px]"
                  style={{ backgroundColor: theme.hex }}
                />

                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#202B3B] border border-white/[0.08] text-[#A6B0C0]">
                        {goal.type}
                      </span>
                      {goal.savingsBox && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#101522] border border-white/[0.07] text-[#A6B0C0]">
                          {goal.savingsBox.name}
                        </span>
                      )}
                      {completed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#35B8A0]/15 text-[#35B8A0]">
                          <CheckCircle2 className="w-3 h-3" /> Achieved
                        </span>
                      )}
                    </div>
                    <h4 className="font-heading text-base font-bold text-[#F5F7FB]">{goal.title}</h4>
                    {goal.type === 'custom' && (goal.startDateKey || goal.endDateKey) && (
                      <p className="text-[11px] text-[#778397] mt-0.5">
                        {goal.startDateKey ? formatIndianDate(goal.startDateKey) : 'Start'} →{' '}
                        {goal.endDateKey ? formatIndianDate(goal.endDateKey) : 'Ongoing'}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(goal)}
                      className="p-1.5 rounded-lg text-[#778397] hover:text-[#F5F7FB] hover:bg-[#202B3B] transition"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(goal)}
                      className="p-1.5 rounded-lg text-[#778397] hover:text-[#F07878] hover:bg-[#F07878]/10 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <div className="p-3 rounded-xl bg-[#101522] border border-white/[0.06]">
                    <p className="text-[11px] text-[#778397]">Target</p>
                    <p className="text-sm font-bold text-[#F5F7FB] font-num mt-0.5">
                      {formatINR(goal.targetAmount)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#101522] border border-white/[0.06]">
                    <p className="text-[11px] text-[#778397]">Saved</p>
                    <p className="text-sm font-bold text-[#35B8A0] font-num mt-0.5">
                      {formatINR(goal.savedAmount)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#101522] border border-white/[0.06]">
                    <p className="text-[11px] text-[#778397]">Remaining</p>
                    <p className="text-sm font-bold text-[#A6B0C0] font-num mt-0.5">
                      {formatINR(goal.remainingAmount)}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#778397]">Progress</span>
                    <span className="font-semibold font-num" style={{ color: theme.hex }}>
                      {goal.progressPercentage}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#101522] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${goal.progressPercentage}%`,
                        backgroundColor: theme.hex,
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Goal Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative w-full max-w-lg fintech-card-elevated rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <h3 className="font-heading text-base font-bold text-[#F5F7FB]">
                  {editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-[#778397] hover:text-[#F5F7FB]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                  Goal Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Monthly ₹20,000 Savings"
                  className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                    Goal Period
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm"
                  >
                    {GOAL_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                    Target Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.targetAmount}
                    onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                    placeholder="50000"
                    className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm font-num"
                  />
                </div>
              </div>

              {form.type === 'custom' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                      Start Date (IST)
                    </label>
                    <input
                      type="date"
                      value={form.startDateKey}
                      onChange={(e) => setForm({ ...form, startDateKey: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg fintech-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                      End Date (IST)
                    </label>
                    <input
                      type="date"
                      value={form.endDateKey}
                      onChange={(e) => setForm({ ...form, endDateKey: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg fintech-input text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                  Scope to Savings Box (Optional)
                </label>
                <select
                  value={form.savingsBox}
                  onChange={(e) => setForm({ ...form, savingsBox: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm"
                >
                  <option value="">All Savings Boxes Combined</option>
                  {boxes.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#778397] mb-1.5">
                  Accent Color
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(BOX_COLOR_THEMES).map(([key, th]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setForm({ ...form, colorTheme: key })}
                      className={`px-3 py-2 rounded-lg border text-left transition flex items-center gap-2 cursor-pointer ${
                        form.colorTheme === key
                          ? 'border-[#5278F5] bg-[#101522]'
                          : 'border-white/[0.08] bg-[#171F2E] hover:border-white/20'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: th.hex }}
                      />
                      <span className="text-xs font-medium text-[#F5F7FB] truncate">
                        {th.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] font-semibold text-sm text-white cursor-pointer disabled:opacity-50 transition"
              >
                {saving ? 'Saving...' : editingGoal ? 'Update Goal' : 'Create Goal'}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Savings Goal?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Your transactions will not be affected.`}
        confirmText="Delete Goal"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
