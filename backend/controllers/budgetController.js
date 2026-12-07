const { db } = require('../config/database');
const { AppError, parsePositiveId, sanitizeText } = require('../utils/helpers');

function resolveExpenseCategory(userId, { category_id, category }) {
  if (category_id) {
    const catId = parsePositiveId(category_id);
    if (!catId) throw new AppError('Invalid category_id.', 400);
    const cat = db
      .prepare('SELECT id, name, type FROM categories WHERE id = ? AND user_id = ?')
      .get(catId, userId);
    if (!cat) throw new AppError('Category not found.', 404);
    if (cat.type !== 'expense') throw new AppError('Budgets can only be set on expense categories.', 400);
    return cat;
  }

  const name = sanitizeText(category, 60);
  if (name) {
    const cat = db
      .prepare(
        "SELECT id, name, type FROM categories WHERE user_id = ? AND LOWER(name) = LOWER(?) AND type = 'expense'"
      )
      .get(userId, name);
    if (!cat) throw new AppError(`Expense category "${name}" not found.`, 404);
    return cat;
  }

  throw new AppError('Expense category or category_id is required.', 400);
}

function parseMonthYear(body) {
  // Accept either { month: "2026-12" } or { month: 12, year: 2026 }
  if (typeof body.month === 'string' && /^\d{4}-\d{2}$/.test(body.month)) {
    const [y, m] = body.month.split('-').map(Number);
    return { month: m, year: y };
  }
  const month = Number(body.month);
  const year = Number(body.year || new Date().getFullYear());
  return { month, year };
}

function formatBudgetRow(row) {
  const spent = Number(row.spent || 0);
  const limit = Number(row.amount || 0);
  const remaining = Number((limit - spent).toFixed(2));
  const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const status = percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'healthy';
  const monthStr = `${row.year}-${String(row.month).padStart(2, '0')}`;

  return {
    id: row.id,
    user_id: row.user_id,
    category_id: row.category_id,
    category: row.category,
    amount: limit,
    limit,
    month: monthStr,
    monthNumber: row.month,
    year: row.year,
    spent,
    remaining,
    percentage,
    status,
    warning:
      status === 'exceeded'
        ? `Exceeded monthly budget by ${(spent - limit).toFixed(2)}`
        : status === 'warning'
          ? `Approaching budget limit (${percentage}% used)`
          : null,
    created_at: row.created_at,
  };
}

// GET /api/budgets
function getBudgets(req, res, next) {
  try {
    const rows = db
      .prepare(
        `SELECT b.id, b.user_id, b.category_id, c.name AS category, b.amount, b.month, b.year, b.created_at,
                COALESCE((
                  SELECT SUM(t.amount)
                  FROM transactions t
                  WHERE t.user_id = b.user_id
                    AND t.category_id = b.category_id
                    AND t.type = 'expense'
                    AND strftime('%Y', t.date) = printf('%04d', b.year)
                    AND strftime('%m', t.date) = printf('%02d', b.month)
                ), 0) AS spent
         FROM budgets b
         JOIN categories c ON b.category_id = c.id
         WHERE b.user_id = ?
         ORDER BY b.year DESC, b.month DESC, c.name ASC`
      )
      .all(req.user.id);

    res.status(200).json({
      success: true,
      budgets: rows.map(formatBudgetRow),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/budgets
function createOrUpsertBudget(req, res, next) {
  try {
    const amount = Number(req.body.amount ?? req.body.limit);
    const { month, year } = parseMonthYear(req.body);

    if (Number.isNaN(amount) || amount <= 0) {
      throw new AppError('Budget amount must be greater than 0.', 400);
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new AppError('Month must be between 1 and 12 (or YYYY-MM).', 400);
    }
    if (!Number.isInteger(year) || year < 2000) {
      throw new AppError('Year must be 2000 or later.', 400);
    }

    const cat = resolveExpenseCategory(req.user.id, req.body);

    const existing = db
      .prepare('SELECT id FROM budgets WHERE user_id = ? AND category_id = ? AND month = ? AND year = ?')
      .get(req.user.id, cat.id, month, year);

    let budgetId;
    if (existing) {
      db.prepare('UPDATE budgets SET amount = ? WHERE id = ? AND user_id = ?').run(
        amount,
        existing.id,
        req.user.id
      );
      budgetId = existing.id;
    } else {
      const result = db
        .prepare('INSERT INTO budgets (user_id, category_id, amount, month, year) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, cat.id, amount, month, year);
      budgetId = Number(result.lastInsertRowid);
    }

    const row = db
      .prepare(
        `SELECT b.id, b.user_id, b.category_id, c.name AS category, b.amount, b.month, b.year, b.created_at,
                COALESCE((
                  SELECT SUM(t.amount)
                  FROM transactions t
                  WHERE t.user_id = b.user_id
                    AND t.category_id = b.category_id
                    AND t.type = 'expense'
                    AND strftime('%Y', t.date) = printf('%04d', b.year)
                    AND strftime('%m', t.date) = printf('%02d', b.month)
                ), 0) AS spent
         FROM budgets b
         JOIN categories c ON b.category_id = c.id
         WHERE b.id = ?`
      )
      .get(budgetId);

    res.status(existing ? 200 : 201).json({ success: true, budget: formatBudgetRow(row) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/budgets/:id
function updateBudget(req, res, next) {
  try {
    const budgetId = parsePositiveId(req.params.id);
    if (!budgetId) throw new AppError('Invalid budget ID.', 400);

    const existing = db
      .prepare('SELECT * FROM budgets WHERE id = ? AND user_id = ?')
      .get(budgetId, req.user.id);

    if (!existing) {
      throw new AppError('Budget not found.', 404);
    }

    const amount =
      req.body.amount !== undefined || req.body.limit !== undefined
        ? Number(req.body.amount ?? req.body.limit)
        : existing.amount;
    if (Number.isNaN(amount) || amount <= 0) {
      throw new AppError('Budget amount must be greater than 0.', 400);
    }

    const parsedPeriod =
      req.body.month !== undefined || req.body.year !== undefined
        ? parseMonthYear({ month: req.body.month ?? existing.month, year: req.body.year ?? existing.year })
        : { month: existing.month, year: existing.year };

    if (!Number.isInteger(parsedPeriod.month) || parsedPeriod.month < 1 || parsedPeriod.month > 12) {
      throw new AppError('Month must be between 1 and 12.', 400);
    }
    if (!Number.isInteger(parsedPeriod.year) || parsedPeriod.year < 2000) {
      throw new AppError('Year must be 2000 or later.', 400);
    }

    let categoryId = existing.category_id;
    if (req.body.category_id !== undefined || req.body.category !== undefined) {
      const cat = resolveExpenseCategory(req.user.id, req.body);
      categoryId = cat.id;
    }

    db.prepare(
      'UPDATE budgets SET category_id = ?, amount = ?, month = ?, year = ? WHERE id = ? AND user_id = ?'
    ).run(categoryId, amount, parsedPeriod.month, parsedPeriod.year, budgetId, req.user.id);

    const row = db
      .prepare(
        `SELECT b.id, b.user_id, b.category_id, c.name AS category, b.amount, b.month, b.year, b.created_at,
                COALESCE((
                  SELECT SUM(t.amount)
                  FROM transactions t
                  WHERE t.user_id = b.user_id
                    AND t.category_id = b.category_id
                    AND t.type = 'expense'
                    AND strftime('%Y', t.date) = printf('%04d', b.year)
                    AND strftime('%m', t.date) = printf('%02d', b.month)
                ), 0) AS spent
         FROM budgets b
         JOIN categories c ON b.category_id = c.id
         WHERE b.id = ?`
      )
      .get(budgetId);

    res.status(200).json({ success: true, budget: formatBudgetRow(row) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/budgets/:id
function deleteBudget(req, res, next) {
  try {
    const budgetId = parsePositiveId(req.params.id);
    if (!budgetId) throw new AppError('Invalid budget ID.', 400);

    const existing = db
      .prepare('SELECT id FROM budgets WHERE id = ? AND user_id = ?')
      .get(budgetId, req.user.id);

    if (!existing) {
      throw new AppError('Budget not found.', 404);
    }

    db.prepare('DELETE FROM budgets WHERE id = ? AND user_id = ?').run(budgetId, req.user.id);
    res.status(200).json({ success: true, message: 'Budget deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBudgets, createOrUpsertBudget, updateBudget, deleteBudget };
