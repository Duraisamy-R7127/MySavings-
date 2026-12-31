import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CalendarDays,
  CalendarRange,
  History,
  Landmark,
  LayoutDashboard,
  Menu,
  PiggyBank,
  Plus,
  PlusCircle,
  Settings,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { formatIndianDate, getTodayISTKey } from '../utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/add', label: 'Add Savings', icon: PlusCircle },
  { to: '/boxes', label: 'Savings Boxes', icon: PiggyBank },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/weekly', label: 'Weekly Analytics', icon: BarChart3 },
  { to: '/monthly', label: 'Monthly Analytics', icon: TrendingUp },
  { to: '/yearly', label: 'Yearly Analytics', icon: CalendarRange },
  { to: '/history', label: 'Transaction History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav = NAV_ITEMS.find((n) => n.to === location.pathname) || NAV_ITEMS[0];
  const todayFormatted = formatIndianDate(getTodayISTKey());

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex flex-col h-full bg-[#101522]">
      {/* Brand Header */}
      <div className="px-6 py-5 flex items-center gap-3 border-b border-white/[0.07]">
        <div className="w-9 h-9 rounded-lg bg-[#5278F5]/15 border border-[#5278F5]/30 flex items-center justify-center shrink-0">
          <Landmark className="w-4.5 h-4.5 text-[#5278F5]" />
        </div>
        <div>
          <h1 className="font-heading text-base font-bold tracking-tight text-[#F5F7FB]">
            SAVEBOX
          </h1>
          <p className="text-[11px] font-medium text-[#778397] tracking-wide">
            Personal Wealth • INR
          </p>
        </div>
      </div>

      {/* Quick Action */}
      <div className="px-4 pt-4 pb-3">
        <button
          onClick={() => {
            navigate('/add');
            onNavigate?.();
          }}
          className="w-full py-2.5 px-3.5 rounded-lg bg-[#5278F5] hover:bg-[#4368E0] active:scale-[0.99] transition text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Deposit (₹)
        </button>
      </div>

      <div className="mx-4 border-t border-white/[0.06] mb-2" />

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto pb-4">
        {NAV_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const showDivider = idx === 3 || idx === 8;
          return (
            <React.Fragment key={item.to}>
              {showDivider && <div className="my-2.5 mx-2 border-t border-white/[0.06]" />}
              <NavLink
                to={item.to}
                end={item.to === '/'}
                onClick={() => onNavigate?.()}
                className={({ isActive }) =>
                  `relative group flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#171F2E] text-[#F5F7FB] border border-white/[0.08]'
                      : 'text-[#A6B0C0] hover:text-[#F5F7FB] hover:bg-[#171F2E]/60 border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#5278F5]" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#5278F5]' : 'text-[#778397] group-hover:text-[#A6B0C0]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Footer Locale Info */}
      <div className="px-5 py-4 border-t border-white/[0.07] bg-[#101522]">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#778397] font-medium">Timezone</span>
          <span className="text-[#A6B0C0] font-semibold">IST (Asia/Kolkata)</span>
        </div>
        <div className="flex items-center justify-between text-[11px] mt-1">
          <span className="text-[#778397] font-medium">Currency</span>
          <span className="text-[#35B8A0] font-semibold">INR (₹)</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#101522] text-[#F5F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-white/[0.07]">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative w-64 h-full border-r border-white/[0.08]"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-3 p-1.5 rounded-lg text-[#A6B0C0] hover:text-white hover:bg-[#202B3B]"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 px-4 sm:px-8 py-4 bg-[#101522]/90 backdrop-blur-md border-b border-white/[0.07] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#171F2E] border border-white/[0.08] text-[#A6B0C0] hover:text-white transition"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-[#F5F7FB] truncate">
                {currentNav.label}
              </h2>
              <p className="text-xs text-[#778397] hidden sm:block">
                Welcome back to SAVEBOX — track your personal savings with precision
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-lg bg-[#171F2E] border border-white/[0.07] text-xs font-medium text-[#A6B0C0]">
              {todayFormatted}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#35B8A0]/12 border border-[#35B8A0]/25 text-xs font-semibold text-[#35B8A0]">
              INR ₹
            </span>
            <Link
              to="/settings"
              title="Settings & Preferences"
              className="w-8 h-8 rounded-lg bg-[#171F2E] hover:bg-[#202B3B] border border-white/[0.08] flex items-center justify-center text-[#A6B0C0] hover:text-[#F5F7FB] transition"
            >
              <User className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1400px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
