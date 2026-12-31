import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AddSavings from './pages/AddSavings';
import SavingsBoxes from './pages/SavingsBoxes';
import CalendarPage from './pages/CalendarPage';
import WeeklyReport from './pages/WeeklyReport';
import MonthlyReport from './pages/MonthlyReport';
import YearlyReport from './pages/YearlyReport';
import TransactionHistory from './pages/TransactionHistory';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddSavings />} />
            <Route path="/boxes" element={<SavingsBoxes />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/weekly" element={<WeeklyReport />} />
            <Route path="/monthly" element={<MonthlyReport />} />
            <Route path="/yearly" element={<YearlyReport />} />
            <Route path="/history" element={<TransactionHistory />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  );
}
