const express = require('express');
const router = express.Router();
const { getExpos, createExpo, updateExpo, deleteExpo } = require('../controllers/expoController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/expos
// @desc    Get all expos
// @access  Public
router.get('/', getExpos);

// @route   POST /api/expos
// @desc    Create a new expo
// @access  Private/Admin
router.post('/', protect, authorize('admin'), createExpo);

// @route   PUT /api/expos/:id
// @desc    Update an expo
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), updateExpo);

// @route   DELETE /api/expos/:id
// @desc    Delete an expo
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), deleteExpo);

module.exports = router;