const express = require('express');
const router = express.Router();
const { register, login, getMe, forgotPassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/auth/register
router.post('/register', register);

// @route   POST /api/auth/login
router.post('/login', login);

// @route   GET /api/auth/me
// @desc    Get current user data
// @access  Private
router.get('/me', protect, getMe);

// @route   POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword);

module.exports = router;