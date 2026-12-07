import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { transactionService } from '../services/transactionService';
import { categoryService } from '../services/categoryService';
import { budgetService } from '../services/budgetService';
import { analyticsService } from '../services/analyticsService';
import { generateSpendingInsights } from '../utils/financeCalculations';
import { formatCurrency } from '../utils/formatters';

const EMPTY_SUMMARY = {
  userMode: 'working_professional',
  totalBalance: 0,
  totalIncome: 0,
  totalExpenses: 0,
  remainingBalance: 0,
  monthlyIncome: 0,
  monthlyExpenses: 0,
  monthlySavings: 0,
  savingsRate: 0,
  currentMonth: new Date().toISOString().slice(0, 7),
  modeMetrics: {
    pocketMoney: 0,
    savingsGoal: 0,
    membershipRevenue: 0,
    trainerSalaries: 0,
    equipmentExpenses: 0,
    netProfit: 0,
    monthlySalary: 0,
    businessRevenue: 0,
    employeeSalaries: 0,
    operationalExpenses: 0,
  },
};

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { isAuthenticated, user } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [monthlySeries, setMonthlySeries] = useState([]);
  const [expenseByCategory, setExpenseByCategory] = useState([]);
  const [currency, setCurrency] = useState(() => window.localStorage.getItem('expensex_currency') || 'USD');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Sequence counter prevents out-of-order API responses from overwriting fresher state
  const requestSeqRef = useRef(0);

  const handleSetCurrency = useCallback((nextCurrency) => {
    setCurrency(nextCurrency);
    window.localStorage.setItem('expensex_currency', nextCurrency);
  }, []);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    const seq = ++requestSeqRef.current;
    setIsLoading(true);
    setError('');

    try {
      const [txRes, catRes, budRes, sumRes, monRes, catAnalyticsRes] = await Promise.all([
        transactionService.getAll('limit=200'),
        categoryService.getAll(),
        budgetService.getAll(),
        analyticsService.getDashboardSummary(),
        analyticsService.getMonthlyAnalytics(),
        analyticsService.getCategoryAnalytics('expense'),
      ]);

      if (seq !== requestSeqRef.current) return;

      setTransactions(Array.isArray(txRes?.transactions) ? txRes.transactions : []);
      setCategories(Array.isArray(catRes?.categories) ? catRes.categories : []);
      setBudgets(Array.isArray(budRes?.budgets) ? budRes.budgets : []);
      setSummary(sumRes?.summary && typeof sumRes.summary === 'object' ? sumRes.summary : EMPTY_SUMMARY);
      setMonthlySeries(Array.isArray(monRes?.monthly) ? monRes.monthly : []);
      setExpenseByCategory(Array.isArray(catAnalyticsRes?.categories) ? catAnalyticsRes.categories : []);
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      setError(err.message || 'Failed to load financial data from server.');
    } finally {
      if (seq === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll();
    } else {
      requestSeqRef.current += 1;
      setTransactions([]);
      setCategories([]);
      setBudgets([]);
      setSummary(EMPTY_SUMMARY);
      setMonthlySeries([]);
      setExpenseByCategory([]);
      setSearchQuery('');
      setError('');
      setIsLoading(false);
    }
  }, [isAuthenticated, user?.user_mode, refreshAll]);

  const insights = useMemo(
    () => generateSpendingInsights(transactions, budgets, currency, user?.user_mode),
    [transactions, budgets, currency, user?.user_mode]
  );

  const formatMoney = useCallback((amount) => formatCurrency(amount, currency), [currency]);

  const addTransaction = useCallback(
    async (tx) => {
      await transactionService.create(tx);
      await refreshAll();
    },
    [refreshAll]
  );

  const updateTransaction = useCallback(
    async (id, updated) => {
      await transactionService.update(id, updated);
      await refreshAll();
    },
    [refreshAll]
  );

  const deleteTransaction = useCallback(
    async (id) => {
      await transactionService.remove(id);
      await refreshAll();
    },
    [refreshAll]
  );

  const addCategory = useCallback(
    async (cat) => {
      await categoryService.create(cat);
      await refreshAll();
    },
    [refreshAll]
  );

  const updateCategory = useCallback(
    async (id, updated) => {
      await categoryService.update(id, updated);
      await refreshAll();
    },
    [refreshAll]
  );

  const deleteCategory = useCallback(
    async (id) => {
      await categoryService.remove(id);
      await refreshAll();
    },
    [refreshAll]
  );

  const saveBudget = useCallback(
    async (budgetData) => {
      await budgetService.upsert({
        category: budgetData.category,
        amount: Number(budgetData.limit ?? budgetData.amount),
        month: budgetData.month,
      });
      await refreshAll();
    },
    [refreshAll]
  );

  const deleteBudget = useCallback(
    async (id) => {
      await budgetService.remove(id);
      await refreshAll();
    },
    [refreshAll]
  );

  const contextValue = useMemo(
    () => ({
      transactions,
      categories,
      budgets,
      budgetUsage: budgets,
      currency,
      setCurrency: handleSetCurrency,
      searchQuery,
      setSearchQuery,
      summary,
      monthlySeries,
      expenseByCategory,
      insights,
      isLoading,
      error,
      refreshAll,
      formatMoney,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      saveBudget,
      deleteBudget,
    }),
    [
      transactions,
      categories,
      budgets,
      currency,
      handleSetCurrency,
      searchQuery,
      summary,
      monthlySeries,
      expenseByCategory,
      insights,
      isLoading,
      error,
      refreshAll,
      formatMoney,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      saveBudget,
      deleteBudget,
    ]
  );

  return <FinanceContext.Provider value={contextValue}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside a FinanceProvider');
  return ctx;
}
