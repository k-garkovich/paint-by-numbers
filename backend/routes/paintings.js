const express = require('express');
const router = express.Router();
const Painting = require('../models/Painting');
const Page = require('../models/Page');
const ColorCode = require('../models/ColorCode');
const UserMarkerNote = require('../models/UserMarkerNote');
const UserPageProgress = require('../models/UserPageProgress');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { validatePainting, handle } = require('../middleware/validation');

// Get all paintings for user
router.get('/', protect, async (req, res, next) => {
  try {
    const paintings = await Painting.find({ user: req.user.id })
      .populate('pages')
      .sort({ createdAt: -1 });
    res.json(paintings);
  } catch (error) {
    next(error);
  }
});

// Create painting
router.post('/', protect, upload.single('coverImage'), validatePainting, handle, async (req, res, next) => {
  let painting;
  try {
    const { title, totalPages } = req.body;
    const coverImage = req.file ? `/uploads/${req.file.filename}` : '';

    const isTemplate = req.body.isTemplate === 'true' && req.user.role === 'admin';

    painting = new Painting({
      user: req.user.id,
      title,
      totalPages: parseInt(totalPages),
      coverImage,
      isTemplate
    });

    await painting.save();

    if (req.body.createPages === 'true') {
      const pages = await Page.insertMany(
        Array.from({ length: painting.totalPages }, (_, index) => ({
          painting: painting._id,
          pageNumber: String(index + 1)
        }))
      );
      painting.pages = pages.map(page => page._id);
      await painting.save();
    }

    res.status(201).json({ message: 'Картина успешно создана', painting });
  } catch (error) {
    if (painting?._id) {
      try {
        await Page.deleteMany({ painting: painting._id });
        await Painting.findByIdAndDelete(painting._id);
      } catch (cleanupError) {
        console.error('Failed to clean up incomplete painting:', cleanupError);
      }
    }
    next(error);
  }
});

// Get painting by ID
router.get('/:id', protect, async (req, res, next) => {
  try {
    const painting = await Painting.findById(req.params.id)
      .populate({
        path: 'pages',
        populate: {
          path: 'colorCodes'
        }
      });

    if (!painting || painting.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Painting not found' });
    }

    res.json(painting);
  } catch (error) {
    next(error);
  }
});

// Update painting
router.put('/:id', protect, upload.single('coverImage'), async (req, res, next) => {
  try {
    let painting = await Painting.findById(req.params.id);

    if (!painting || painting.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Картина не найдена' });
    }

    const { title, totalPages, isTemplate } = req.body;

    if (title) painting.title = title;
    if (totalPages) painting.totalPages = parseInt(totalPages);
    if (req.file) painting.coverImage = `/uploads/${req.file.filename}`;
    if (isTemplate !== undefined && req.user.role === 'admin') {
      painting.isTemplate = isTemplate === 'true';
    }

    await painting.save();
    res.json({ message: 'Картина успешно обновлена', painting });
  } catch (error) {
    next(error);
  }
});

// Delete painting
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const painting = await Painting.findById(req.params.id);

    if (!painting || painting.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Painting not found' });
    }

    // Delete dependent records for pages owned by this painting.
    const pages = await Page.find({ painting: painting._id }).select('_id');
    const pageIds = pages.map(page => page._id);
    const colorCodes = await ColorCode.find({ page: { $in: pageIds } }).select('_id');
    const colorCodeIds = colorCodes.map(colorCode => colorCode._id);

    await Promise.all([
      UserPageProgress.deleteMany({ page: { $in: pageIds } }),
      UserMarkerNote.deleteMany({ colorCode: { $in: colorCodeIds } }),
      ColorCode.deleteMany({ _id: { $in: colorCodeIds } }),
      Page.deleteMany({ _id: { $in: pageIds } })
    ]);

    await Painting.findByIdAndDelete(req.params.id);
    res.json({ message: 'Painting deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
