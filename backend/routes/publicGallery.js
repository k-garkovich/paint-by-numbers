const express = require('express');
const router = express.Router();
const PublicColorCode = require('../models/PublicColorCode');
const ColorCode = require('../models/ColorCode');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get public gallery
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = 'newest' } = req.query;
    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 };
    if (sort === 'likes') sortOption = { likes: -1 };
    if (sort === 'views') sortOption = { views: -1 };

    const publicCodes = await PublicColorCode.find({ isPublished: true })
      .populate('user', 'username profileImage')
      .populate('colorCode')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await PublicColorCode.countDocuments({ isPublished: true });

    res.json({
      publicCodes,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Publish color code to gallery
router.post('/publish', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { colorCodeId, title, description } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const colorCode = await ColorCode.findById(colorCodeId);
    if (!colorCode || colorCode.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Color code not found' });
    }

    const publicColorCode = new PublicColorCode({
      colorCode: colorCodeId,
      user: req.user.id,
      title,
      description,
      image,
      isPublished: true
    });

    await publicColorCode.save();
    colorCode.isPublished = true;
    await colorCode.save();

    res.status(201).json({ message: 'Color code published successfully', publicColorCode });
  } catch (error) {
    next(error);
  }
});

// Get public code details
router.get('/:id', async (req, res, next) => {
  try {
    const publicCode = await PublicColorCode.findById(req.params.id)
      .populate('user', 'username profileImage bio')
      .populate('colorCode');

    if (!publicCode) {
      return res.status(404).json({ message: 'Public code not found' });
    }

    // Increment views
    publicCode.views += 1;
    await publicCode.save();

    res.json(publicCode);
  } catch (error) {
    next(error);
  }
});

// Like public code
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const publicCode = await PublicColorCode.findById(req.params.id);

    if (!publicCode) {
      return res.status(404).json({ message: 'Public code not found' });
    }

    const alreadyLiked = publicCode.likes.includes(req.user.id);
    if (alreadyLiked) {
      publicCode.likes = publicCode.likes.filter(id => id.toString() !== req.user.id);
    } else {
      publicCode.likes.push(req.user.id);
    }

    await publicCode.save();
    res.json({ message: 'Like updated', publicCode });
  } catch (error) {
    next(error);
  }
});

// Save/bookmark public code
router.post('/:id/save', protect, async (req, res, next) => {
  try {
    const publicCode = await PublicColorCode.findById(req.params.id);

    if (!publicCode) {
      return res.status(404).json({ message: 'Public code not found' });
    }

    const alreadySaved = publicCode.saves.includes(req.user.id);
    if (alreadySaved) {
      publicCode.saves = publicCode.saves.filter(id => id.toString() !== req.user.id);
    } else {
      publicCode.saves.push(req.user.id);
    }

    await publicCode.save();
    res.json({ message: 'Save updated', publicCode });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
