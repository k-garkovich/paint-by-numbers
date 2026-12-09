const express = require('express');
const router = express.Router();
const Page = require('../models/Page');
const Painting = require('../models/Painting');
const UserPageProgress = require('../models/UserPageProgress');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const pageNumberCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

// Merge user's per-page progress (status, materials, rating) into a page object
async function mergeProgress(pageObj, userId) {
  pageObj.rating = 0;
  const prog = await UserPageProgress.findOne({ user: userId, page: pageObj._id });
  if (prog) {
    pageObj.status = prog.status;
    pageObj.materials = prog.materials;
    pageObj.rating = prog.rating || 0;
    pageObj.completed = prog.status === 'completed';
  }
  return pageObj;
}

// Resolve which painting holds the actual pages (template for clones, self otherwise)
function getSourcePaintingId(painting) {
  return painting.sourceTemplate || painting._id;
}

// Check that user can access the painting (owns it or owns a clone of it)
async function getUserPainting(paintingId, userId) {
  const painting = await Painting.findById(paintingId);
  if (!painting) return null;
  if (painting.user.toString() === userId) return painting;
  return null;
}

// Check that user can access a page (via direct ownership or a clone pointing to the page's painting)
async function resolvePageAccess(pageId, userId) {
  const page = await Page.findById(pageId).populate('painting');
  if (!page) return null;

  const painting = page.painting;

  // User owns the painting that contains this page directly
  if (painting.user.toString() === userId) return { page, userPainting: painting };

  // User has a clone whose sourceTemplate = page's painting
  const userCopy = await Painting.findOne({ user: userId, sourceTemplate: painting._id });
  if (userCopy) return { page, userPainting: userCopy };

  return null;
}

// Get favorite pages for current user
router.get('/favorites', protect, async (req, res, next) => {
  try {
    const paintings = await Painting.find({ user: req.user.id });
    const paintingIds = paintings.map(p => p._id);

    // Collect all page IDs from user's paintings (including clones pointing to templates)
    const allPageIds = paintings.flatMap(p => p.pages.map(id => id.toString()));

    const pages = await Page.find({ _id: { $in: allPageIds }, favorited: true })
      .populate('painting', 'title')
      .sort({ updatedAt: -1 });
    res.json(pages);
  } catch (error) {
    next(error);
  }
});

// Toggle page favorite
router.post('/:id/favorite', protect, async (req, res, next) => {
  try {
    const access = await resolvePageAccess(req.params.id, req.user.id);
    if (!access) return res.status(403).json({ message: 'Not authorized' });

    const { page } = access;
    page.favorited = !page.favorited;
    await page.save();
    res.json({ page });
  } catch (error) {
    next(error);
  }
});

// Get pages for a painting
router.get('/painting/:paintingId', protect, async (req, res, next) => {
  try {
    const painting = await Painting.findById(req.params.paintingId);
    if (!painting || painting.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Painting not found' });
    }

    // For clones: load pages from the template; for originals: load own pages
    const sourcePaintingId = getSourcePaintingId(painting);
    const pages = await Page.find({ painting: sourcePaintingId })
      .populate('colorCodes');
    pages.sort((a, b) => (
      pageNumberCollator.compare(a.pageNumber, b.pageNumber)
      || a._id.toString().localeCompare(b._id.toString())
    ));

    // Merge per-user progress
    const result = await Promise.all(
      pages.map(p => mergeProgress(p.toObject(), req.user.id))
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Create page (admin only — pages always go on the template painting)
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { paintingId, pageNumber, status, title } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    let painting = await Painting.findById(paintingId);
    if (!painting) return res.status(404).json({ message: 'Painting not found' });

    // If this is a user copy, redirect page creation to the source template
    if (painting.sourceTemplate) {
      const template = await Painting.findById(painting.sourceTemplate);
      if (!template) return res.status(404).json({ message: 'Template not found' });
      painting = template;
    }

    if (painting.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const page = new Page({
      painting: painting._id,
      pageNumber,
      title: title || '',
      image,
      status: 'not_started',
      completed: false
    });

    await page.save();
    painting.pages.push(page._id);
    painting.totalPages = painting.pages.length;
    await painting.save();

    // Sync new page into all user copies
    await Painting.updateMany(
      { sourceTemplate: painting._id },
      { $addToSet: { pages: page._id }, $inc: { totalPages: 1 } }
    );

    res.status(201).json({ message: 'Page created successfully', page });
  } catch (error) {
    next(error);
  }
});

// Get page by ID
router.get('/:id', protect, async (req, res, next) => {
  try {
    const access = await resolvePageAccess(req.params.id, req.user.id);
    if (!access) return res.status(403).json({ message: 'Not authorized' });

    const { page } = access;
    await page.populate('colorCodes');
    await page.populate('painting');

    const result = await mergeProgress(page.toObject(), req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Update page
router.put('/:id', protect, upload.single('image'), async (req, res, next) => {
  try {
    const access = await resolvePageAccess(req.params.id, req.user.id);
    if (!access) return res.status(403).json({ message: 'Not authorized' });

    const { page, userPainting } = access;
    const { completed, status, title, pageNumber, materials, rating } = req.body;

    if (rating !== undefined && (!Number.isInteger(Number(rating)) || Number(rating) < 0 || Number(rating) > 5)) {
      return res.status(400).json({ message: 'Rating must be an integer between 0 and 5' });
    }

    // Structural changes are allowed to admins or to the owner of the source painting.
    // A user viewing a template through a clone cannot modify the shared template page.
    if (req.user.role === 'admin' || page.painting.user.toString() === req.user.id) {
      if (title !== undefined) page.title = title;
      if (pageNumber !== undefined) page.pageNumber = pageNumber;
      if (req.file) page.image = `/uploads/${req.file.filename}`;
      await page.save();
    }

    // Per-user progress (status, materials) — stored in UserPageProgress
    const hasProgressUpdate = status !== undefined || completed !== undefined || materials !== undefined || rating !== undefined;
    if (hasProgressUpdate) {
      const newStatus = status !== undefined
        ? status
        : (completed !== undefined ? (completed === true || completed === 'true' ? 'completed' : 'not_started') : undefined);

      const update = { updatedAt: new Date() };
      if (newStatus !== undefined) update.status = newStatus;
      if (materials !== undefined) {
        update.materials = Array.isArray(materials) ? materials : JSON.parse(materials);
      }
      if (rating !== undefined) update.rating = Number(rating);

      await UserPageProgress.findOneAndUpdate(
        { user: req.user.id, page: page._id },
        update,
        { upsert: true, new: true }
      );

      // Update completedPages on user's painting
      const completedCount = await UserPageProgress.countDocuments({
        user: req.user.id,
        page: { $in: userPainting.pages },
        status: 'completed'
      });
      userPainting.completedPages = completedCount;
      await userPainting.save();
    }

    const result = await mergeProgress(page.toObject(), req.user.id);
    res.json({ message: 'Page updated successfully', page: result });
  } catch (error) {
    next(error);
  }
});

// Delete page (admin only)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const page = await Page.findById(req.params.id).populate('painting');
    if (!page) return res.status(404).json({ message: 'Page not found' });

    if (page.painting.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const painting = await Painting.findById(page.painting);
    painting.pages = painting.pages.filter(p => p.toString() !== req.params.id);
    painting.totalPages = painting.pages.length;
    await painting.save();

    // Remove from all user copies
    await Painting.updateMany(
      { sourceTemplate: painting._id },
      { $pull: { pages: page._id }, $inc: { totalPages: -1 } }
    );

    // Remove all user progress for this page
    await UserPageProgress.deleteMany({ page: req.params.id });

    await Page.findByIdAndDelete(req.params.id);
    res.json({ message: 'Page deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
