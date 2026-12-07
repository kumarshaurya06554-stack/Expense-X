const express = require('express');
const { register, login, getMe, updateMe, updateMode } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.put('/mode', authenticate, updateMode);

module.exports = router;
