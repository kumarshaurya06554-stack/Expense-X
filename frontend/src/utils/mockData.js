// Temporary mock data used during frontend development before Express + SQLite integration.

export const DEMO_USER = {
  id: 'demo-user-1',
  name: 'Alex Morgan',
  email: 'alex.morgan@expensex.app',
  role: 'Personal Account',
};

export const INITIAL_CATEGORIES = [
  { id: 'cat_1', name: 'Salary', type: 'income', icon: 'Briefcase', color: '#10b981' },
  { id: 'cat_2', name: 'Freelance', type: 'income', icon: 'Laptop', color: '#0ea5e9' },
  { id: 'cat_3', name: 'Investments', type: 'income', icon: 'TrendingUp', color: '#14b8a6' },
  { id: 'cat_4', name: 'Housing & Rent', type: 'expense', icon: 'Home', color: '#0f172a' },
  { id: 'cat_5', name: 'Food & Groceries', type: 'expense', icon: 'Utensils', color: '#10b981' },
  { id: 'cat_6', name: 'Transportation', type: 'expense', icon: 'Car', color: '#3b82f6' },
  { id: 'cat_7', name: 'Utilities & Bills', type: 'expense', icon: 'Zap', color: '#f59e0b' },
  { id: 'cat_8', name: 'Healthcare', type: 'expense', icon: 'HeartPulse', color: '#ef4444' },
  { id: 'cat_9', name: 'Entertainment', type: 'expense', icon: 'Film', color: '#8b5cf6' },
  { id: 'cat_10', name: 'Shopping', type: 'expense', icon: 'ShoppingBag', color: '#ec4899' },
];

export const INITIAL_TRANSACTIONS = [
  { id: 'tx_1', title: 'Monthly Tech Salary', amount: 5200, type: 'income', category: 'Salary', date: '2026-12-01', note: 'December payroll' },
  { id: 'tx_2', title: 'Apartment Lease', amount: 1450, type: 'expense', category: 'Housing & Rent', date: '2026-12-02', note: 'Monthly rent' },
  { id: 'tx_3', title: 'Fresh Market Groceries', amount: 185.4, type: 'expense', category: 'Food & Groceries', date: '2026-12-03', note: 'Weekly produce & pantry' },
  { id: 'tx_4', title: 'Product Design Retainer', amount: 1100, type: 'income', category: 'Freelance', date: '2026-12-04', note: 'Client milestone' },
  { id: 'tx_5', title: 'Metro Pass & Rideshare', amount: 74, type: 'expense', category: 'Transportation', date: '2026-12-05', note: 'Commute' },
  { id: 'tx_6', title: 'Electric & Fiber Bill', amount: 132, type: 'expense', category: 'Utilities & Bills', date: '2026-12-05', note: 'Monthly utilities' },
  { id: 'tx_7', title: 'Cinema & Streaming', amount: 46, type: 'expense', category: 'Entertainment', date: '2026-12-06', note: 'Weekend outing' },
  { id: 'tx_8', title: 'Winter Jacket', amount: 165, type: 'expense', category: 'Shopping', date: '2026-12-06', note: 'Seasonal apparel' },
  { id: 'tx_9', title: 'Monthly Tech Salary', amount: 5200, type: 'income', category: 'Salary', date: '2026-11-01', note: 'November payroll' },
  { id: 'tx_10', title: 'Apartment Lease', amount: 1450, type: 'expense', category: 'Housing & Rent', date: '2026-11-02', note: 'November rent' },
  { id: 'tx_11', title: 'Index ETF Dividend', amount: 280, type: 'income', category: 'Investments', date: '2026-11-18', note: 'Quarterly payout' },
  { id: 'tx_12', title: 'Supermarket & Dining', amount: 410, type: 'expense', category: 'Food & Groceries', date: '2026-11-21', note: 'Groceries + dinner' },
  { id: 'tx_13', title: 'Monthly Tech Salary', amount: 5000, type: 'income', category: 'Salary', date: '2026-10-01', note: 'October payroll' },
  { id: 'tx_14', title: 'Apartment Lease', amount: 1450, type: 'expense', category: 'Housing & Rent', date: '2026-10-02', note: 'October rent' },
  { id: 'tx_15', title: 'Dental Checkup', amount: 210, type: 'expense', category: 'Healthcare', date: '2026-10-14', note: 'Routine care' },
];

export const INITIAL_BUDGETS = [
  { id: 'b_1', category: 'Housing & Rent', limit: 1500, month: '2026-12' },
  { id: 'b_2', category: 'Food & Groceries', limit: 500, month: '2026-12' },
  { id: 'b_3', category: 'Transportation', limit: 150, month: '2026-12' },
  { id: 'b_4', category: 'Utilities & Bills', limit: 150, month: '2026-12' },
  { id: 'b_5', category: 'Shopping', limit: 150, month: '2026-12' },
];

export const CATEGORY_ICON_OPTIONS = [
  'Briefcase',
  'Laptop',
  'TrendingUp',
  'Home',
  'Utensils',
  'Car',
  'Zap',
  'HeartPulse',
  'Film',
  'ShoppingBag',
  'GraduationCap',
  'Plane',
  'Wallet',
  'BookOpen',
  'Dumbbell',
  'Award',
  'Users',
  'Wrench',
  'Megaphone',
  'Building2',
  'Settings',
];
