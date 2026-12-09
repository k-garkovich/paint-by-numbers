const express = require('express');
const router = express.Router();
const Painting = require('../models/Painting');
const { protect } = require('../middleware/auth');

// Get all templates
router.get('/', protect, async (req, res, next) => {
  try {
    const templates = await Painting.find({ isTemplate: true })
      .populate('pages')
      .sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    next(error);
  }
});

// Clone template to user's collection (shares template pages, no page duplication)
router.post('/:id/clone', protect, async (req, res, next) => {
  try {
    const template = await Painting.findById(req.params.id);

    if (!template || !template.isTemplate) {
      return res.status(404).json({ message: 'Template not found' });
    }

    const existing = await Painting.findOne({ user: req.user.id, sourceTemplate: template._id });
    if (existing) {
      return res.status(409).json({ message: 'Раскраска уже в вашей коллекции' });
    }

    // Reference the same page documents — no cloning of pages
    const newPainting = new Painting({
      user: req.user.id,
      title: template.title,
      coverImage: template.coverImage,
      totalPages: template.totalPages,
      completedPages: 0,
      sourceTemplate: template._id,
      pages: template.pages
    });
    await newPainting.save();

    res.status(201).json({ message: 'Раскраска добавлена в вашу коллекцию', painting: newPainting });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
