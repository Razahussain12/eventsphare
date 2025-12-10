const Exhibitor = require('../models/Exhibitor');
const User = require('../models/User');
const Expo = require('../models/Expo');

// @desc    Register as exhibitor
// @route   POST /api/exhibitors/register
// @access  Private/Exhibitor
const registerExhibitor = async (req, res) => {
  try {
    const { expoId, companyName, description, logo, boothNumber, products } = req.body;

    // Check if expo exists
    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ message: 'Expo not found' });
    }

    // Check if user is already registered for this expo
    const existingExhibitor = await Exhibitor.findOne({
      userId: req.user._id,
      expoId: expoId
    });

    if (existingExhibitor) {
      return res.status(400).json({ message: 'Already registered for this expo' });
    }

    const exhibitor = await Exhibitor.create({
      userId: req.user._id,
      expoId,
      companyName,
      description,
      logo,
      boothNumber,
      products: products || [],
    });

    const populatedExhibitor = await Exhibitor.findById(exhibitor._id)
      .populate('userId', 'name email')
      .populate('expoId', 'title date location');

    res.status(201).json(populatedExhibitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all exhibitors (admin only)
// @route   GET /api/exhibitors
// @access  Private/Admin
const getExhibitors = async (req, res) => {
  try {
    const exhibitors = await Exhibitor.find({})
      .populate({
        path: 'userId',
        select: 'name email',
        options: { strictPopulate: false } // Allow null userId
      })
      .populate('expoId', 'title date location');
    res.json(exhibitors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve exhibitor
// @route   PUT /api/exhibitors/approve/:id
// @access  Private/Admin
const approveExhibitor = async (req, res) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id);

    if (!exhibitor) {
      return res.status(404).json({ message: 'Exhibitor not found' });
    }

    exhibitor.status = 'approved';
    await exhibitor.save();

    const updatedExhibitor = await Exhibitor.findById(exhibitor._id)
      .populate('userId', 'name email')
      .populate('expoId', 'title date location');

    res.json(updatedExhibitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update exhibitor profile
// @route   PUT /api/exhibitors/:id
// @access  Private/Exhibitor
const updateExhibitor = async (req, res) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id);

    if (!exhibitor) {
      return res.status(404).json({ message: 'Exhibitor not found' });
    }

    // Check if user owns this exhibitor profile OR is an admin
    const isOwner = exhibitor.userId && exhibitor.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(401).json({ message: 'Not authorized to update this profile' });
    }

    const updatedExhibitor = await Exhibitor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('userId', 'name email').populate('expoId', 'title date location');

    res.json(updatedExhibitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin add exhibitor
// @route   POST /api/exhibitors/admin/add
// @access  Private/Admin
const adminAddExhibitor = async (req, res) => {
  try {
    const { expoId, companyName, description, logo, boothNumber, products } = req.body;

    // Check if expo exists
    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ message: 'Expo not found' });
    }

    const exhibitor = await Exhibitor.create({
      userId: null, // Admin-created exhibitors don't have a user initially
      expoId,
      companyName,
      description,
      logo,
      boothNumber,
      products: products || [],
      status: 'approved', // Admin-added exhibitors are auto-approved
    });

    const populatedExhibitor = await Exhibitor.findById(exhibitor._id)
      .populate({
        path: 'userId',
        select: 'name email',
        options: { strictPopulate: false } // Allow null userId
      })
      .populate('expoId', 'title date location');

    res.status(201).json(populatedExhibitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerExhibitor,
  getExhibitors,
  approveExhibitor,
  updateExhibitor,
  adminAddExhibitor,
};