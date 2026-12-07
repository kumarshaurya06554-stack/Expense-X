// Centralized financial calculation engine.
// Keeping all math here avoids duplicated calculations across Dashboard, Analytics, and Budgets.

import { formatCurrency, getMonthKey } from './formatters';

export function computeSummaryTotals(transactions, referenceMonth) {
  const monthKey =
    referenceMonth ||
    (transactions.length > 0
      ? transactions.map((t) => getMonthKey(t.date)).sort().at(-1)
      : new Date().toISOString().slice(0, 7));

  let totalIncome = 0;
  let totalExpenses = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    const isCurrentMonth = getMonthKey(tx.date) === monthKey;
    if (tx.type === 'income') {
      totalIncome += amt;
      if (isCurrentMonth) monthlyIncome += amt;
    } else {
      totalExpenses += amt;
      if (isCurrentMonth) monthlyExpenses += amt;
    }
  });

  const totalBalance = totalIncome - totalExpenses;
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

  return {
    totalBalance,
    totalIncome,
    totalExpenses,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    savingsRate,
    currentMonth: monthKey,
  };
}

export function computeMonthlySeries(transactions) {
  const grouped = new Map();

  transactions.forEach((tx) => {
    const key = getMonthKey(tx.date);
    if (!key) return;
    if (!grouped.has(key)) {
      const [year, month] = key.split('-');
      const label = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      grouped.set(key, { monthKey: key, label, income: 0, expenses: 0, savings: 0 });
    }
    const row = grouped.get(key);
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') row.income += amt;
    else row.expenses += amt;
    row.savings = Number((row.income - row.expenses).toFixed(2));
  });

  return Array.from(grouped.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

export function computeCategoryBreakdown(transactions, type = 'expense') {
  const map = new Map();
  transactions
    .filter((tx) => tx.type === type)
    .forEach((tx) => {
      map.set(tx.category, (map.get(tx.category) || 0) + (Number(tx.amount) || 0));
    });

  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
    .sort((a, b) => b.value - a.value);
}

export function computeBudgetUsage(budgets, transactions, targetMonth) {
  return budgets.map((b) => {
    const monthToCheck = b.month || targetMonth;
    const spent = transactions
      .filter(
        (tx) =>
          tx.type === 'expense' &&
          tx.category === b.category &&
          getMonthKey(tx.date) === monthToCheck
      )
      .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);

    const limit = Number(b.limit) || 0;
    const remaining = limit - spent;
    const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const status = percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'healthy';

    return { ...b, spent, remaining, percentage, status };
  });
}

export function generateSpendingInsights(
  transactions,
  budgets,
  currencyCode = 'USD',
  userMode = 'working_professional'
) {
  const totals = computeSummaryTotals(transactions);
  const categoryBreakdown = computeCategoryBreakdown(transactions, 'expense');
  const budgetStatuses = computeBudgetUsage(budgets, transactions, totals.currentMonth);
  const insights = [];

  if (categoryBreakdown.length > 0) {
    const top = categoryBreakdown[0];
    const share =
      totals.totalExpenses > 0 ? Math.round((top.value / totals.totalExpenses) * 100) : 0;
    insights.push({
      id: 'top-category',
      tone: 'info',
      title: `Top Spend: ${top.name}`,
      message: `${top.name} accounts for ${share}% of your total expenses (${formatCurrency(top.value, currencyCode)}).`,
    });
  }

  const exceeded = budgetStatuses.filter((b) => b.status === 'exceeded');
  const approaching = budgetStatuses.filter((b) => b.status === 'warning');

  if (exceeded.length > 0) {
    insights.push({
      id: 'budget-exceeded',
      tone: 'danger',
      title: `${exceeded[0].category} Budget Exceeded`,
      message: `You spent ${formatCurrency(exceeded[0].spent, currencyCode)} against a ${formatCurrency(exceeded[0].limit, currencyCode)} monthly limit.`,
    });
  } else if (approaching.length > 0) {
    insights.push({
      id: 'budget-warning',
      tone: 'warning',
      title: `${approaching[0].category} Near Limit`,
      message: `You have used ${approaching[0].percentage}% of your ${approaching[0].category} budget.`,
    });
  }

  if (totals.monthlyIncome > 0) {
    const isBusiness = userMode === 'gym_owner' || userMode === 'company';
    insights.push({
      id: 'savings-rate',
      tone: totals.savingsRate >= 20 ? 'success' : 'warning',
      title: isBusiness
        ? `Operating Profit Margin: ${totals.savingsRate}%`
        : `Monthly Savings Rate: ${totals.savingsRate}%`,
      message: isBusiness
        ? `Net margin this month is ${formatCurrency(totals.monthlySavings, currencyCode)}.`
        : totals.savingsRate >= 20
          ? `Strong discipline! You saved ${formatCurrency(totals.monthlySavings, currencyCode)} this month.`
          : `Try trimming discretionary categories to reach a 20%+ monthly savings target.`,
    });
  }

  return insights;
}
