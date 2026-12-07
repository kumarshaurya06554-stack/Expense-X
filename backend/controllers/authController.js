const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');
const {
  AppError,
  VALID_USER_MODES,
  getCategoriesForMode,
  isValidEmail,
  isValidUserMode,
  sanitizeText,
} = require('../utils/helpers');

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function seedStarterCategories(userId, mode) {
  const presets = getCategoriesForMode(mode);
  const insert = db.prepare(
    'INSERT OR IGNORE INTO categories (user_id, name, type, icon, color) VALUES (?, ?, ?, ?, ?)'
  );
  for (const cat of presets) {
    insert.run(userId, cat.name, cat.type, cat.icon, cat.color);
  }
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const name = sanitizeText(req.body.name, 100);
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || '');
    const rawMode = req.body.user_mode;
    const userMode = rawMode !== undefined && rawMode !== null && rawMode !== '' ? String(rawMode).trim() : null;

    if (name.length < 2) {
      throw new AppError('Full name must be at least 2 characters.', 400);
    }
    if (!isValidEmail(email)) {
      throw new AppError('Please provide a valid email address.', 400);
    }
    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters long.', 400);
    }
    if (userMode !== null && !isValidUserMode(userMode)) {
      throw new AppError(
        `Invalid user_mode. Allowed modes: ${VALID_USER_MODES.join(', ')}.`,
        400
      );
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = db
      .prepare('INSERT INTO users (name, email, password, user_mode) VALUES (?, ?, ?, ?)')
      .run(name, email, hashedPassword, userMode);

    const userId = Number(result.lastInsertRowid);
    if (userMode) {
      seedStarterCategories(userId, userMode);
    }

    const user = db
      .prepare('SELECT id, name, email, user_mode, created_at FROM users WHERE id = ?')
      .get(userId);
    const token = signToken(user.id);

    res.status(201).json({ success: true, token, user });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const userRow = db
      .prepare('SELECT id, name, email, password, user_mode, created_at FROM users WHERE email = ?')
      .get(email);

    if (!userRow) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, userRow.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(userRow.id);
    const { password: _omitted, ...user } = userRow;

    res.status(200).json({ success: true, token, user });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
function getMe(req, res) {
  res.status(200).json({ success: true, user: req.user });
}

// PUT /api/auth/me
function updateMe(req, res, next) {
  try {
    const name = sanitizeText(req.body.name, 100);
    const email = sanitizeText(req.body.email, 160).toLowerCase();

    if (name.length < 2) {
      throw new AppError('Full name must be at least 2 characters.', 400);
    }
    if (!isValidEmail(email)) {
      throw new AppError('Please provide a valid email address.', 400);
    }

    const conflict = db
      .prepare('SELECT id FROM users WHERE email = ? AND id != ?')
      .get(email, req.user.id);
    if (conflict) {
      throw new AppError('That email is already in use by another account.', 409);
    }

    db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, req.user.id);
    const updatedUser = db
      .prepare('SELECT id, name, email, user_mode, created_at FROM users WHERE id = ?')
      .get(req.user.id);

    res.status(200).json({ success: true, user: updatedUser });
  } catch (err) {
    next(err);
  }
}

// PUT /api/auth/mode
function updateMode(req, res, next) {
  try {
    const mode = String(req.body.user_mode || '').trim();
    if (!isValidUserMode(mode)) {
      throw new AppError(
        `Invalid user_mode. Allowed modes: ${VALID_USER_MODES.join(', ')}.`,
        400
      );
    }

    db.prepare('UPDATE users SET user_mode = ? WHERE id = ?').run(mode, req.user.id);
    // Add default categories for the selected mode without deleting any existing categories
    seedStarterCategories(req.user.id, mode);

    const updatedUser = db
      .prepare('SELECT id, name, email, user_mode, created_at FROM users WHERE id = ?')
      .get(req.user.id);

    res.status(200).json({ success: true, user: updatedUser });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe, updateMe, updateMode };
