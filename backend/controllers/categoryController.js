const { db } = require('../config/database');
const { AppError, parsePositiveId, sanitizeText } = require('../utils/helpers');

// GET /api/categories
function getCategories(req, res, next) {
  try {
    const typeFilter = req.query.type;
    let rows;
    if (typeFilter === 'income' || typeFilter === 'expense') {
      rows = db
        .prepare(
          'SELECT id, user_id, name, type, icon, color, created_at FROM categories WHERE user_id = ? AND type = ? ORDER BY type, name'
        )
        .all(req.user.id, typeFilter);
    } else {
      rows = db
        .prepare(
          'SELECT id, user_id, name, type, icon, color, created_at FROM categories WHERE user_id = ? ORDER BY type, name'
        )
        .all(req.user.id);
    }

    res.status(200).json({ success: true, categories: rows });
  } catch (err) {
    next(err);
  }
}

// POST /api/categories
function createCategory(req, res, next) {
  try {
    const name = sanitizeText(req.body.name, 60);
    const type = req.body.type;
    const icon = sanitizeText(req.body.icon || 'Tag', 40) || 'Tag';
    const color = sanitizeText(req.body.color || '#10b981', 20) || '#10b981';

    if (name.length < 1) {
      throw new AppError('Category name is required.', 400);
    }
    if (type !== 'income' && type !== 'expense') {
      throw new AppError('Category type must be either income or expense.', 400);
    }

    const duplicate = db
      .prepare('SELECT id FROM categories WHERE user_id = ? AND LOWER(name) = LOWER(?) AND type = ?')
      .get(req.user.id, name, type);

    if (duplicate) {
      throw new AppError(`A ${type} category named "${name}" already exists.`, 409);
    }

    const result = db
      .prepare('INSERT INTO categories (user_id, name, type, icon, color) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, name, type, icon, color);

    const category = db
      .prepare('SELECT id, user_id, name, type, icon, color, created_at FROM categories WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    res.status(201).json({ success: true, category });
  } catch (err) {
    next(err);
  }
}

// PUT /api/categories/:id
function updateCategory(req, res, next) {
  try {
    const categoryId = parsePositiveId(req.params.id);
    if (!categoryId) throw new AppError('Invalid category ID.', 400);

    const existing = db
      .prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?')
      .get(categoryId, req.user.id);

    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const name = req.body.name !== undefined ? sanitizeText(req.body.name, 60) : existing.name;
    const type = req.body.type !== undefined ? req.body.type : existing.type;
    const icon = req.body.icon !== undefined ? sanitizeText(req.body.icon, 40) : existing.icon;
    const color = req.body.color !== undefined ? sanitizeText(req.body.color, 20) : existing.color;

    if (!name) throw new AppError('Category name cannot be empty.', 400);
    if (type !== 'income' && type !== 'expense') {
      throw new AppError('Category type must be either income or expense.', 400);
    }

    const duplicate = db
      .prepare(
        'SELECT id FROM categories WHERE user_id = ? AND LOWER(name) = LOWER(?) AND type = ? AND id != ?'
      )
      .get(req.user.id, name, type, categoryId);
    if (duplicate) {
      throw new AppError(`Another ${type} category named "${name}" already exists.`, 409);
    }

    db.prepare('UPDATE categories SET name = ?, type = ?, icon = ?, color = ? WHERE id = ? AND user_id = ?').run(
      name,
      type,
      icon,
      color,
      categoryId,
      req.user.id
    );

    const updated = db
      .prepare('SELECT id, user_id, name, type, icon, color, created_at FROM categories WHERE id = ?')
      .get(categoryId);

    res.status(200).json({ success: true, category: updated });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/categories/:id
function deleteCategory(req, res, next) {
  try {
    const categoryId = parsePositiveId(req.params.id);
    if (!categoryId) throw new AppError('Invalid category ID.', 400);

    const existing = db
      .prepare('SELECT id FROM categories WHERE id = ? AND user_id = ?')
      .get(categoryId, req.user.id);

    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const usage = db
      .prepare('SELECT COUNT(*) AS count FROM transactions WHERE category_id = ? AND user_id = ?')
      .get(categoryId, req.user.id);

    if (usage.count > 0) {
      throw new AppError(
        'Cannot delete this category because transactions are linked to it.',
        409
      );
    }

    db.prepare('DELETE FROM categories WHERE id = ? AND user_id = ?').run(categoryId, req.user.id);

    res.status(200).json({ success: true, message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
