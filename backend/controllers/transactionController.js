const { db } = require('../config/database');
const {
  AppError,
  isValidDate,
  parsePositiveId,
  sanitizeText,
} = require('../utils/helpers');

function resolveUserCategory(userId, { category_id, category, type }) {
  if (category_id !== undefined && category_id !== null && category_id !== '') {
    const parsedCatId = parsePositiveId(category_id);
    if (!parsedCatId) throw new AppError('Invalid category ID.', 400);
    const cat = db
      .prepare('SELECT id, name, type FROM categories WHERE id = ? AND user_id = ?')
      .get(parsedCatId, userId);
    if (!cat) throw new AppError('Selected category does not exist for your account.', 404);
    if (cat.type !== type) {
      throw new AppError(`Category "${cat.name}" is for ${cat.type}, not ${type}.`, 400);
    }
    return cat;
  }

  const catName = sanitizeText(category, 60);
  if (catName) {
    const cat = db
      .prepare('SELECT id, name, type FROM categories WHERE user_id = ? AND LOWER(name) = LOWER(?) AND type = ?')
      .get(userId, catName, type);
    if (!cat) {
      throw new AppError(`Category "${catName}" (${type}) was not found.`, 404);
    }
    return cat;
  }

  throw new AppError('A valid category or category_id is required.', 400);
}

// GET /api/transactions
function getTransactions(req, res, next) {
  try {
    const {
      search = '',
      type = '',
      category_id = '',
      category = '',
      startDate = '',
      endDate = '',
      page = '1',
      limit = '50',
    } = req.query;

    const conditions = ['t.user_id = ?'];
    const params = [req.user.id];

    if (type === 'income' || type === 'expense') {
      conditions.push('t.type = ?');
      params.push(type);
    }

    if (category_id) {
      const catId = parsePositiveId(category_id);
      if (!catId) throw new AppError('Invalid category_id filter.', 400);
      conditions.push('t.category_id = ?');
      params.push(catId);
    } else if (category && category !== 'all') {
      conditions.push('LOWER(c.name) = LOWER(?)');
      params.push(sanitizeText(category, 60));
    }

    if (startDate) {
      if (!isValidDate(startDate)) throw new AppError('Invalid startDate format (YYYY-MM-DD).', 400);
      conditions.push('t.date >= ?');
      params.push(startDate);
    }

    if (endDate) {
      if (!isValidDate(endDate)) throw new AppError('Invalid endDate format (YYYY-MM-DD).', 400);
      conditions.push('t.date <= ?');
      params.push(endDate);
    }

    const q = sanitizeText(search, 100);
    if (q) {
      const likeTerm = `%${q}%`;
      conditions.push('(t.title LIKE ? OR t.description LIKE ? OR c.name LIKE ?)');
      params.push(likeTerm, likeTerm, likeTerm);
    }

    const whereClause = conditions.join(' AND ');
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const countRow = db
      .prepare(
        `SELECT COUNT(*) AS total
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE ${whereClause}`
      )
      .get(...params);

    const rows = db
      .prepare(
        `SELECT t.id, t.user_id, t.category_id, c.name AS category, c.icon AS category_icon,
                c.color AS category_color, t.title, t.amount, t.type, t.description,
                t.description AS note, t.date, t.created_at
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE ${whereClause}
         ORDER BY t.date DESC, t.id DESC
         LIMIT ? OFFSET ?`
      )
      .all(...params, limitNum, offset);

    res.status(200).json({
      success: true,
      transactions: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: countRow.total,
        totalPages: Math.max(1, Math.ceil(countRow.total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/transactions/:id
function getTransactionById(req, res, next) {
  try {
    const txId = parsePositiveId(req.params.id);
    if (!txId) throw new AppError('Invalid transaction ID.', 400);

    const row = db
      .prepare(
        `SELECT t.id, t.user_id, t.category_id, c.name AS category, c.icon AS category_icon,
                c.color AS category_color, t.title, t.amount, t.type, t.description,
                t.description AS note, t.date, t.created_at
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE t.id = ? AND t.user_id = ?`
      )
      .get(txId, req.user.id);

    if (!row) {
      throw new AppError('Transaction not found.', 404);
    }

    res.status(200).json({ success: true, transaction: row });
  } catch (err) {
    next(err);
  }
}

// POST /api/transactions
function createTransaction(req, res, next) {
  try {
    const type = req.body.type;
    const amount = Number(req.body.amount);
    const description = sanitizeText(req.body.description ?? req.body.note ?? '', 500);
    const title = sanitizeText(req.body.title || description, 120);
    const date = req.body.date;

    if (type !== 'income' && type !== 'expense') {
      throw new AppError('Transaction type must be either income or expense.', 400);
    }
    if (Number.isNaN(amount) || amount <= 0) {
      throw new AppError('Transaction amount must be a positive number.', 400);
    }
    if (!title) {
      throw new AppError('Transaction title is required.', 400);
    }
    if (!isValidDate(date)) {
      throw new AppError('Valid date (YYYY-MM-DD) is required.', 400);
    }

    const resolvedCat = resolveUserCategory(req.user.id, {
      category_id: req.body.category_id,
      category: req.body.category,
      type,
    });

    const result = db
      .prepare(
        `INSERT INTO transactions (user_id, category_id, title, amount, type, description, date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(req.user.id, resolvedCat.id, title, amount, type, description, date);

    const created = db
      .prepare(
        `SELECT t.id, t.user_id, t.category_id, c.name AS category, c.icon AS category_icon,
                c.color AS category_color, t.title, t.amount, t.type, t.description,
                t.description AS note, t.date, t.created_at
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE t.id = ?`
      )
      .get(Number(result.lastInsertRowid));

    res.status(201).json({ success: true, transaction: created });
  } catch (err) {
    next(err);
  }
}

// PUT /api/transactions/:id
function updateTransaction(req, res, next) {
  try {
    const txId = parsePositiveId(req.params.id);
    if (!txId) throw new AppError('Invalid transaction ID.', 400);

    const existing = db
      .prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?')
      .get(txId, req.user.id);

    if (!existing) {
      throw new AppError('Transaction not found.', 404);
    }

    const type = req.body.type !== undefined ? req.body.type : existing.type;
    const amount = req.body.amount !== undefined ? Number(req.body.amount) : existing.amount;
    const description =
      req.body.description !== undefined || req.body.note !== undefined
        ? sanitizeText(req.body.description ?? req.body.note ?? '', 500)
        : existing.description;
    const title =
      req.body.title !== undefined ? sanitizeText(req.body.title, 120) : existing.title;
    const date = req.body.date !== undefined ? req.body.date : existing.date;

    if (type !== 'income' && type !== 'expense') {
      throw new AppError('Transaction type must be either income or expense.', 400);
    }
    if (Number.isNaN(amount) || amount <= 0) {
      throw new AppError('Transaction amount must be a positive number.', 400);
    }
    if (!title) {
      throw new AppError('Transaction title cannot be empty.', 400);
    }
    if (!isValidDate(date)) {
      throw new AppError('Valid date (YYYY-MM-DD) is required.', 400);
    }

    let categoryId = existing.category_id;
    if (req.body.category_id !== undefined || req.body.category !== undefined) {
      const resolvedCat = resolveUserCategory(req.user.id, {
        category_id: req.body.category_id,
        category: req.body.category,
        type,
      });
      categoryId = resolvedCat.id;
    } else {
      const currentCat = db
        .prepare('SELECT id, type, name FROM categories WHERE id = ? AND user_id = ?')
        .get(existing.category_id, req.user.id);
      if (!currentCat || currentCat.type !== type) {
        throw new AppError('Updated transaction type does not match its category.', 400);
      }
    }

    db.prepare(
      `UPDATE transactions
       SET category_id = ?, title = ?, amount = ?, type = ?, description = ?, date = ?
       WHERE id = ? AND user_id = ?`
    ).run(categoryId, title, amount, type, description, date, txId, req.user.id);

    const updated = db
      .prepare(
        `SELECT t.id, t.user_id, t.category_id, c.name AS category, c.icon AS category_icon,
                c.color AS category_color, t.title, t.amount, t.type, t.description,
                t.description AS note, t.date, t.created_at
         FROM transactions t
         JOIN categories c ON t.category_id = c.id
         WHERE t.id = ?`
      )
      .get(txId);

    res.status(200).json({ success: true, transaction: updated });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/transactions/:id
function deleteTransaction(req, res, next) {
  try {
    const txId = parsePositiveId(req.params.id);
    if (!txId) throw new AppError('Invalid transaction ID.', 400);

    const existing = db
      .prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?')
      .get(txId, req.user.id);

    if (!existing) {
      throw new AppError('Transaction not found.', 404);
    }

    db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(txId, req.user.id);

    res.status(200).json({ success: true, message: 'Transaction deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
