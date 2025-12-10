const Expo = require('../models/Expo');

// @desc    Get all expos
// @route   GET /api/expos
// @access  Public
const getExpos = async (req, res) => {
  try {
    const expos = await Expo.find({}).populate('createdBy', 'name email');
    res.json(expos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new expo
// @route   POST /api/expos
// @access  Private/Admin
const createExpo = async (req, res) => {
  try {
    const { title, date, location, description, theme } = req.body;

    const expo = await Expo.create({
      title,
      date,
      location,
      description,
      theme,
      createdBy: req.user._id,
    });

    const populatedExpo = await Expo.findById(expo._id).populate('createdBy', 'name email');
    res.status(201).json(populatedExpo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an expo
// @route   PUT /api/expos/:id
// @access  Private/Admin
const updateExpo = async (req, res) => {
  try {
    const expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({ message: 'Expo not found' });
    }

    // Check if user is the creator or admin
    if (expo.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to update this expo' });
    }

    const updatedExpo = await Expo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('createdBy', 'name email');

    res.json(updatedExpo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an expo
// @route   DELETE /api/expos/:id
// @access  Private/Admin
const deleteExpo = async (req, res) => {
  try {
    const expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({ message: 'Expo not found' });
    }

    // Check if user is the creator or admin
    if (expo.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to delete this expo' });
    }

    await Expo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expo removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getExpos,
  createExpo,
  updateExpo,
  deleteExpo,
};