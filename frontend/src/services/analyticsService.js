import { apiRequest } from './api';

export const analyticsService = {
  getDashboardSummary: () => apiRequest('/dashboard/summary'),
  getMonthlyAnalytics: () => apiRequest('/analytics/monthly'),
  getCategoryAnalytics: (type = 'expense') =>
    apiRequest(`/analytics/categories?type=${encodeURIComponent(type)}`),
  getIncomeExpenseComparison: () => apiRequest('/analytics/income-expense'),
};
