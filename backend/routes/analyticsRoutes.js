const express = require('express');
const {
  dashboardSummary,
  monthlyAnalytics,
  categoryAnalytics,
  incomeExpenseComparison,
} = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/dashboard/summary', dashboardSummary);
router.get('/analytics/monthly', monthlyAnalytics);
router.get('/analytics/categories', categoryAnalytics);
router.get('/analytics/income-expense', incomeExpenseComparison);

module.exports = router;
