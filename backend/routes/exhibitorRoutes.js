const express = require('express');
const router = express.Router();
const {
  registerExhibitor,
  getExhibitors,
  approveExhibitor,
  updateExhibitor,
  adminAddExhibitor
} = require('../controllers/exhibitorController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   POST /api/exhibitors/register
// @desc    Register as exhibitor
// @access  Private/Exhibitor or Admin
router.post('/register', protect, authorize('exhibitor', 'admin'), registerExhibitor);

// @route   GET /api/exhibitors
// @desc    Get all exhibitors
// @access  Private/Admin
router.get('/', protect, authorize('admin'), getExhibitors);

// @route   PUT /api/exhibitors/approve/:id
// @desc    Approve exhibitor
// @access  Private/Admin
router.put('/approve/:id', protect, authorize('admin'), approveExhibitor);

// @route   PUT /api/exhibitors/:id
// @desc    Update exhibitor profile
// @access  Private/Exhibitor or Admin
router.put('/:id', protect, authorize('exhibitor', 'admin'), updateExhibitor);

// @route   POST /api/exhibitors/admin/add
// @desc    Admin add exhibitor
// @access  Private/Admin
router.post('/admin/add', protect, authorize('admin'), adminAddExhibitor);

module.exports = router;