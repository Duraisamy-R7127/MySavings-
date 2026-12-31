const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (!data.message && res.status >= 500) {
      throw new Error('Backend server or MongoDB is not connected. Start backend/server.js with your MongoDB URI.');
    }
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),

  // Dashboard & Analytics
  getDashboard: () => request('/analytics/dashboard'),
  getCalendar: (year, month) => request(`/analytics/calendar?year=${year}&month=${month}`),
  getWeeklyReport: (dateKey) =>
    request(`/analytics/weekly${dateKey ? `?dateKey=${encodeURIComponent(dateKey)}` : ''}`),
  getMonthlyReport: (year, month) =>
    request(`/analytics/monthly?year=${year}&month=${month}`),
  getYearlyReport: (year) => request(`/analytics/yearly?year=${year}`),

  // Savings Boxes
  getBoxes: () => request('/boxes'),
  getBox: (id) => request(`/boxes/${id}`),
  createBox: (payload) =>
    request('/boxes', { method: 'POST', body: JSON.stringify(payload) }),
  updateBox: (id, payload) =>
    request(`/boxes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBox: (id) => request(`/boxes/${id}`, { method: 'DELETE' }),

  // Transactions
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/transactions?${qs.toString()}`);
  },
  createTransaction: (payload) =>
    request('/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  updateTransaction: (id, payload) =>
    request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),

  // Goals
  getGoals: () => request('/goals'),
  createGoal: (payload) =>
    request('/goals', { method: 'POST', body: JSON.stringify(payload) }),
  updateGoal: (id, payload) =>
    request(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteGoal: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
};
