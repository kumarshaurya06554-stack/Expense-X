class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

const VALID_USER_MODES = ['student', 'gym_owner', 'working_professional', 'company'];

function isValidUserMode(mode) {
  return VALID_USER_MODES.includes(String(mode || '').trim());
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
}

function parsePositiveId(rawId) {
  const num = Number(rawId);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function sanitizeText(value, maxLen = 255) {
  return String(value || '').trim().slice(0, maxLen);
}

const MODE_CATEGORIES = {
  student: [
    { name: 'Pocket Money', type: 'income', icon: 'Wallet', color: '#10b981' },
    { name: 'Scholarship / Grant', type: 'income', icon: 'GraduationCap', color: '#0ea5e9' },
    { name: 'Part-Time / Stipend', type: 'income', icon: 'Laptop', color: '#14b8a6' },
    { name: 'Food & Canteen', type: 'expense', icon: 'Utensils', color: '#10b981' },
    { name: 'Books & Supplies', type: 'expense', icon: 'BookOpen', color: '#0f172a' },
    { name: 'Hostel / Rent', type: 'expense', icon: 'Home', color: '#6366f1' },
    { name: 'Transportation', type: 'expense', icon: 'Car', color: '#3b82f6' },
    { name: 'Entertainment', type: 'expense', icon: 'Film', color: '#8b5cf6' },
  ],
  gym_owner: [
    { name: 'Membership Revenue', type: 'income', icon: 'Dumbbell', color: '#10b981' },
    { name: 'Personal Training', type: 'income', icon: 'Award', color: '#0ea5e9' },
    { name: 'Supplements & Merch', type: 'income', icon: 'ShoppingBag', color: '#14b8a6' },
    { name: 'Trainer Salaries', type: 'expense', icon: 'Users', color: '#0f172a' },
    { name: 'Equipment Expenses', type: 'expense', icon: 'Wrench', color: '#f59e0b' },
    { name: 'Facility Rent', type: 'expense', icon: 'Home', color: '#3b82f6' },
    { name: 'Utilities & Maintenance', type: 'expense', icon: 'Zap', color: '#ef4444' },
    { name: 'Marketing', type: 'expense', icon: 'Megaphone', color: '#8b5cf6' },
  ],
  working_professional: [
    { name: 'Monthly Salary', type: 'income', icon: 'Briefcase', color: '#10b981' },
    { name: 'Freelance', type: 'income', icon: 'Laptop', color: '#0ea5e9' },
    { name: 'Investments', type: 'income', icon: 'TrendingUp', color: '#14b8a6' },
    { name: 'Housing & Rent', type: 'expense', icon: 'Home', color: '#0f172a' },
    { name: 'Food & Groceries', type: 'expense', icon: 'Utensils', color: '#10b981' },
    { name: 'Transportation', type: 'expense', icon: 'Car', color: '#3b82f6' },
    { name: 'Utilities & Bills', type: 'expense', icon: 'Zap', color: '#f59e0b' },
    { name: 'Healthcare', type: 'expense', icon: 'HeartPulse', color: '#ef4444' },
    { name: 'Shopping', type: 'expense', icon: 'ShoppingBag', color: '#ec4899' },
  ],
  company: [
    { name: 'Business Revenue', type: 'income', icon: 'Building2', color: '#10b981' },
    { name: 'Client Retainers', type: 'income', icon: 'Briefcase', color: '#0ea5e9' },
    { name: 'Consulting Income', type: 'income', icon: 'TrendingUp', color: '#14b8a6' },
    { name: 'Employee Salaries', type: 'expense', icon: 'Users', color: '#0f172a' },
    { name: 'Operational Expenses', type: 'expense', icon: 'Settings', color: '#f59e0b' },
    { name: 'Office Rent & Utilities', type: 'expense', icon: 'Home', color: '#3b82f6' },
    { name: 'Software & Cloud', type: 'expense', icon: 'Laptop', color: '#8b5cf6' },
    { name: 'Travel & Client Ops', type: 'expense', icon: 'Plane', color: '#ec4899' },
  ],
};

function getCategoriesForMode(mode) {
  return MODE_CATEGORIES[mode] || MODE_CATEGORIES.working_professional;
}

module.exports = {
  AppError,
  VALID_USER_MODES,
  isValidUserMode,
  isValidEmail,
  isValidDate,
  parsePositiveId,
  sanitizeText,
  MODE_CATEGORIES,
  getCategoriesForMode,
};
