const express = require('express');
const router = express.Router();
const Painting = require('../models/Painting');
const { protect } = require('../middleware/auth');

// Get favorites
router.get('/', protect, async (req, res, next) => {
  try {
    const favorites = await Painting.find({ user: req.user.id, favorited: true })
      .populate('pages');
    res.json(favorites);
  } catch (error) {
    next(error);
  }
});

// Add to favorites
router.post('/:paintingId', protect, async (req, res, next) => {
  try {
    const painting = await Painting.findById(req.params.paintingId);

    if (!painting || painting.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Painting not found' });
    }

    painting.favorited = true;
    await painting.save();

    res.json({ message: 'Added to favorites', painting });
  } catch (error) {
    next(error);
  }
});

// Remove from favorites
router.delete('/:paintingId', protect, async (req, res, next) => {
  try {
    const painting = await Painting.findById(req.params.paintingId);

    if (!painting || painting.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Painting not found' });
    }

    painting.favorited = false;
    await painting.save();

    res.json({ message: 'Removed from favorites', painting });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
