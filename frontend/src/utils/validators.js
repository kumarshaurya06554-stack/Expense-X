export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validateLogin(values) {
  const errors = {};
  if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.';
  if (!values.password || values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

export function validateRegister(values) {
  const errors = {};
  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.';
  if (!values.password || values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function validateTransaction(values) {
  const errors = {};
  if (!values.title || !values.title.trim()) errors.title = 'Title is required.';
  const amount = Number(values.amount);
  if (!values.amount || Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  }
  if (!values.category) errors.category = 'Please choose a category.';
  if (!values.date) errors.date = 'Date is required.';
  return errors;
}

export function validateCategory(values) {
  const errors = {};
  if (!values.name || !values.name.trim()) errors.name = 'Category name is required.';
  if (!values.type) errors.type = 'Select income or expense.';
  return errors;
}

export function validateBudget(values) {
  const errors = {};
  if (!values.category) errors.category = 'Select a category.';
  const limit = Number(values.limit);
  if (!values.limit || Number.isNaN(limit) || limit <= 0) {
    errors.limit = 'Budget limit must be greater than 0.';
  }
  if (!values.month) errors.month = 'Select a budget month.';
  return errors;
}
