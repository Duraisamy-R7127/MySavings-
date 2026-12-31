import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, FileDown, Globe, IndianRupee, Sliders } from 'lucide-react';
import { api } from '../utils/api';
import { formatINR } from '../utils/format';
import { generateSavingsStatementPDF } from '../utils/pdfStatement';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const [health, setHealth] = useState(null);
  const [smallThreshold, setSmallThreshold] = useState(
    localStorage.getItem('savebox_small_threshold') || '500'
  );
  const [highThreshold, setHighThreshold] = useState(
    localStorage.getItem('savebox_high_threshold') || '2000'
  );
  const [exporting, setExporting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api
      .getHealth()
      .then((res) => setHealth(res))
      .catch(() => setHealth({ database: 'disconnected' }));
  }, []);

  const saveThresholds = (e) => {
    e.preventDefault();
    localStorage.setItem('savebox_small_threshold', String(Number(smallThreshold) || 500));
    localStorage.setItem('savebox_high_threshold', String(Number(highThreshold) || 2000));
    showToast('Calendar thresholds updated', 'success');
  };

  const handleDownloadPDF = async () => {
    setExporting(true);
    try {
      // Fetch all pages of transactions from MongoDB so nothing is omitted
      const allTransactions = [];
      let page = 1;
      let totalPages = 1;

      do {
        const res = await api.getTransactions({ page, limit: 100, sortBy: 'date', sortOrder: 'desc' });
        const rows = res.data || [];
        allTransactions.push(...rows);
        totalPages = res.pagination?.totalPages || 1;
        page += 1;
      } while (page <= totalPages);

      const boxesRes = await api.getBoxes();
      await generateSavingsStatementPDF({
        transactions: allTransactions,
        boxes: boxesRes.data || [],
      });

      showToast(
        allTransactions.length > 0
          ? `Downloaded PDF statement (${allTransactions.length} transactions)`
          : 'Downloaded PDF statement',
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Failed to generate PDF statement', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      {/* Regional & Currency */}
      <div className="fintech-card rounded-2xl p-6 space-y-4">
        <h3 className="font-heading text-base font-bold text-[#F5F7FB] flex items-center gap-2">
          <IndianRupee className="w-4.5 h-4.5 text-[#5278F5]" />
          Regional &amp; Currency Configuration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-xl bg-[#101522] border border-white/[0.06]">
            <p className="text-[11px] text-[#778397]">Currency</p>
            <p className="text-sm font-semibold text-[#F5F7FB] mt-1">Indian Rupee (₹ / INR)</p>
          </div>
          <div className="p-4 rounded-xl bg-[#101522] border border-white/[0.06]">
            <p className="text-[11px] text-[#778397]">Numbering Format</p>
            <p className="text-sm font-semibold text-[#F5F7FB] font-num mt-1">
              {formatINR(100000)} (en-IN)
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#101522] border border-white/[0.06]">
            <p className="text-[11px] text-[#778397]">Timezone</p>
            <p className="text-sm font-semibold text-[#F5F7FB] mt-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#35B8A0]" /> Asia/Kolkata (IST)
            </p>
          </div>
        </div>
      </div>

      {/* Database Status */}
      <div className="fintech-card rounded-2xl p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#35B8A0]/12 border border-[#35B8A0]/25 flex items-center justify-center">
            <Database className="w-5 h-5 text-[#35B8A0]" />
          </div>
          <div>
            <h4 className="font-heading text-sm font-bold text-[#F5F7FB]">MongoDB Connection</h4>
            <p className="text-xs text-[#778397]">
              Persistent storage for Savings Box, Indian Bank, and transactions.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
            health?.database === 'connected'
              ? 'bg-[#35B8A0]/12 text-[#35B8A0] border border-[#35B8A0]/25'
              : 'bg-[#F07878]/12 text-[#F07878] border border-[#F07878]/25'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {health?.database || 'checking...'}
        </span>
      </div>

      {/* Calendar Thresholds */}
      <form onSubmit={saveThresholds} className="fintech-card rounded-2xl p-6 space-y-4">
        <h3 className="font-heading text-base font-bold text-[#F5F7FB] flex items-center gap-2">
          <Sliders className="w-4.5 h-4.5 text-[#9270E8]" />
          Calendar Deposit Thresholds
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#E7B65C] mb-1.5">
              Small Deposit (Gold) Below ₹
            </label>
            <input
              type="number"
              min="1"
              value={smallThreshold}
              onChange={(e) => setSmallThreshold(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm font-num"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#9270E8] mb-1.5">
              Higher Deposit (Violet) At or Above ₹
            </label>
            <input
              type="number"
              min="1"
              value={highThreshold}
              onChange={(e) => setHighThreshold(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg fintech-input text-sm font-num"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] text-xs font-semibold text-white cursor-pointer transition"
        >
          Save Thresholds
        </button>
      </form>

      {/* Export PDF Statement */}
      <div className="fintech-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-heading text-sm font-bold text-[#F5F7FB]">
            Transaction Statement (PDF)
          </h4>
          <p className="text-xs text-[#778397] mt-0.5">
            Download your complete savings transaction statement.
          </p>
        </div>
        <button
          onClick={handleDownloadPDF}
          disabled={exporting}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] text-xs font-semibold text-white shadow-sm cursor-pointer disabled:opacity-50 transition shrink-0"
        >
          <FileDown className="w-4 h-4" />
          {exporting ? 'GENERATING PDF...' : 'DOWNLOAD TRANSACTION STATEMENT (PDF)'}
        </button>
      </div>
    </div>
  );
}
