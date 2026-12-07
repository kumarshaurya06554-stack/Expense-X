const { db } = require('../config/database');

function getDashboardSummary(userId) {
  const userRow = db.prepare('SELECT user_mode FROM users WHERE id = ?').get(userId);
  const userMode = userRow?.user_mode || 'working_professional';

  const latestMonthRow = db
    .prepare(
      `SELECT strftime('%Y-%m', MAX(date)) AS latestMonth
       FROM transactions
       WHERE user_id = ?`
    )
    .get(userId);

  const currentMonth = latestMonthRow?.latestMonth || new Date().toISOString().slice(0, 7);

  // Single aggregated query across all user transactions & categories
  const rows = db
    .prepare(
      `SELECT
         LOWER(c.name) AS categoryKey,
         t.type AS type,
         COALESCE(SUM(t.amount), 0) AS total,
         COALESCE(SUM(CASE WHEN strftime('%Y-%m', t.date) = ? THEN t.amount ELSE 0 END), 0) AS monthlyTotal
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ?
       GROUP BY LOWER(c.name), t.type`
    )
    .all(currentMonth, userId);

  let totalIncome = 0;
  let totalExpenses = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  const totalsByKey = new Map();

  for (const row of rows) {
    const total = Number(row.total || 0);
    const monthly = Number(row.monthlyTotal || 0);
    if (row.type === 'income') {
      totalIncome += total;
      monthlyIncome += monthly;
    } else {
      totalExpenses += total;
      monthlyExpenses += monthly;
    }
    totalsByKey.set(`${row.type}:${row.categoryKey}`, { total, monthly });
  }

  totalIncome = Number(totalIncome.toFixed(2));
  totalExpenses = Number(totalExpenses.toFixed(2));
  monthlyIncome = Number(monthlyIncome.toFixed(2));
  monthlyExpenses = Number(monthlyExpenses.toFixed(2));

  const totalBalance = Number((totalIncome - totalExpenses).toFixed(2));
  const monthlySavings = Number((monthlyIncome - monthlyExpenses).toFixed(2));
  const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

  const getSum = (type, name, period = 'total') => {
    const entry = totalsByKey.get(`${type}:${name.toLowerCase()}`);
    if (!entry) return 0;
    return Number((period === 'monthly' ? entry.monthly : entry.total).toFixed(2));
  };

  return {
    userMode,
    totalIncome,
    totalExpenses,
    totalBalance,
    remainingBalance: totalBalance,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    savingsRate,
    currentMonth,
    modeMetrics: {
      pocketMoney: getSum('income', 'Pocket Money'),
      savingsGoal: Math.max(0, totalBalance),
      membershipRevenue: getSum('income', 'Membership Revenue'),
      trainerSalaries: getSum('expense', 'Trainer Salaries'),
      equipmentExpenses: getSum('expense', 'Equipment Expenses'),
      netProfit: totalBalance,
      monthlySalary: getSum('income', 'Monthly Salary', 'monthly'),
      businessRevenue: getSum('income', 'Business Revenue'),
      employeeSalaries: getSum('expense', 'Employee Salaries'),
      operationalExpenses: getSum('expense', 'Operational Expenses'),
    },
  };
}

function getMonthlyAnalytics(userId) {
  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-%m', date) AS monthKey,
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
       FROM transactions
       WHERE user_id = ?
       GROUP BY strftime('%Y-%m', date)
       ORDER BY monthKey ASC`
    )
    .all(userId);

  return rows.map((row) => {
    const [year, month] = row.monthKey.split('-');
    const label = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    });
    const income = Number(row.income || 0);
    const expenses = Number(row.expenses || 0);
    return {
      monthKey: row.monthKey,
      label,
      income,
      expenses,
      savings: Number((income - expenses).toFixed(2)),
    };
  });
}

function getCategoryAnalytics(userId, type = 'expense') {
  const targetType = type === 'income' ? 'income' : 'expense';
  const rows = db
    .prepare(
      `SELECT c.id AS category_id, c.name AS name, c.icon, c.color,
              COALESCE(SUM(t.amount), 0) AS value
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ? AND t.type = ?
       GROUP BY c.id, c.name, c.icon, c.color
       ORDER BY value DESC`
    )
    .all(userId, targetType);

  return rows.map((r) => ({
    ...r,
    value: Number(Number(r.value || 0).toFixed(2)),
  }));
}

module.exports = {
  getDashboardSummary,
  getMonthlyAnalytics,
  getCategoryAnalytics,
};
