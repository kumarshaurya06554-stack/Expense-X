const {
  getDashboardSummary,
  getMonthlyAnalytics,
  getCategoryAnalytics,
} = require('../services/reportService');

// GET /api/dashboard/summary
function dashboardSummary(req, res, next) {
  try {
    const summary = getDashboardSummary(req.user.id);
    res.status(200).json({ success: true, summary });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/monthly
function monthlyAnalytics(req, res, next) {
  try {
    const monthly = getMonthlyAnalytics(req.user.id);
    res.status(200).json({ success: true, monthly });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/categories
function categoryAnalytics(req, res, next) {
  try {
    const type = req.query.type === 'income' ? 'income' : 'expense';
    const categories = getCategoryAnalytics(req.user.id, type);
    res.status(200).json({ success: true, categories });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/income-expense
function incomeExpenseComparison(req, res, next) {
  try {
    const summary = getDashboardSummary(req.user.id);
    const series = getMonthlyAnalytics(req.user.id);
    res.status(200).json({
      success: true,
      totals: {
        totalIncome: summary.totalIncome,
        totalExpenses: summary.totalExpenses,
        remainingBalance: summary.remainingBalance,
      },
      series,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  dashboardSummary,
  monthlyAnalytics,
  categoryAnalytics,
  incomeExpenseComparison,
};
