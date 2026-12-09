const express = require('express');
const router = express.Router();
const ColorCode = require('../models/ColorCode');
const UserMarkerNote = require('../models/UserMarkerNote');
const Page = require('../models/Page');
const Painting = require('../models/Painting');
const { protect, authorize } = require('../middleware/auth');
const { validateColorCode, handle } = require('../middleware/validation');

// Check user has access to a page: either owns its painting directly, or owns a clone of it
async function authorizePageAccess(pageId, userId) {
  const page = await Page.findById(pageId);
  if (!page) return null;
  const painting = await Painting.findById(page.painting);
  if (!painting) return null;
  if (painting.user.toString() === userId) return { page, painting };
  const userCopy = await Painting.findOne({ user: userId, sourceTemplate: painting._id });
  if (userCopy) return { page, painting };
  return null;
}

// Get color codes for a page (merged with user's personal marker notes)
router.get('/page/:pageId', protect, async (req, res, next) => {
  try {
    const access = await authorizePageAccess(req.params.pageId, req.user.id);
    if (!access) return res.status(403).json({ message: 'Not authorized' });

    const { page, painting } = access;
    // Pages are always on the template now; no need to resolve further
    const targetPage = page;

    const colorCodes = await ColorCode.find({ page: targetPage._id })
      .populate('markerBrand');

    // Sort by saved order in page.colorCodes
    const orderMap = new Map();
    targetPage.colorCodes.forEach((id, i) => orderMap.set(id.toString(), i));
    colorCodes.sort((a, b) => {
      const ai = orderMap.has(a._id.toString()) ? orderMap.get(a._id.toString()) : 9999;
      const bi = orderMap.has(b._id.toString()) ? orderMap.get(b._id.toString()) : 9999;
      return ai - bi;
    });

    // Merge user's personal marker notes into the response
    const ids = colorCodes.map(cc => cc._id);
    const notes = await UserMarkerNote.find({ user: req.user.id, colorCode: { $in: ids } });
    const notesMap = {};
    notes.forEach(n => { notesMap[n.colorCode.toString()] = n; });

    const result = colorCodes.map(cc => {
      const obj = cc.toObject();
      const note = notesMap[cc._id.toString()];
      if (note) {
        obj.markerNumber = note.markerNumber;
        obj.markerType = note.markerType;
      }
      return obj;
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Reorder color codes for a page
router.put('/page/:pageId/reorder', protect, async (req, res, next) => {
  try {
    const access = await authorizePageAccess(req.params.pageId, req.user.id);
    if (!access) return res.status(403).json({ message: 'Not authorized' });

    const { page } = access;
    page.colorCodes = req.body.order;
    await page.save();

    res.json({ message: 'Reordered successfully' });
  } catch (error) {
    next(error);
  }
});

// Create color code (admin only)
router.post('/', protect, authorize('admin'), validateColorCode, handle, async (req, res, next) => {
  try {
    const { pageId, colorCode, hexColor, markerNumber, markerType, markerBrand } = req.body;

    const page = await Page.findById(pageId);
    if (!page) return res.status(404).json({ message: 'Page not found' });

    const painting = await Painting.findById(page.painting);
    if (!painting) {
      return res.status(404).json({ message: 'Painting not found' });
    }

    const newColorCode = new ColorCode({
      page: page._id,
      painting: page.painting,
      user: req.user.id,
      colorCode,
      hexColor,
      markerNumber,
      markerType,
      markerBrand
    });

    await newColorCode.save();
    page.colorCodes.push(newColorCode._id);
    await page.save();

    res.status(201).json({ message: 'Color code created successfully', colorCode: newColorCode });
  } catch (error) {
    next(error);
  }
});

// Update color code:
//   admin — updates global fields (hexColor, colorCode, markerNumber, markerType)
//   user  — saves personal marker note (markerNumber, markerType only)
router.put('/:id', protect, async (req, res, next) => {
  try {
    const colorCode = await ColorCode.findById(req.params.id);
    if (!colorCode) {
      return res.status(404).json({ message: 'Color code not found' });
    }

    if (req.user.role === 'admin') {
      const { markerNumber, markerType, markerBrand, hexColor, colorCode: colorCodeValue } = req.body;
      if (markerNumber !== undefined) colorCode.markerNumber = markerNumber;
      if (markerType !== undefined) colorCode.markerType = markerType;
      if (markerBrand !== undefined) colorCode.markerBrand = markerBrand;
      if (hexColor !== undefined) colorCode.hexColor = hexColor;
      if (colorCodeValue !== undefined) colorCode.colorCode = colorCodeValue;
      await colorCode.save();
      res.json({ message: 'Color code updated successfully', colorCode });
    } else {
      // Regular user: save personal marker note only
      const { markerNumber, markerType } = req.body;
      const note = await UserMarkerNote.findOneAndUpdate(
        { user: req.user.id, colorCode: req.params.id },
        { markerNumber: markerNumber ?? '', markerType: markerType ?? '' },
        { upsert: true, new: true }
      );
      res.json({ message: 'Marker note saved', colorCode: { ...colorCode.toObject(), markerNumber: note.markerNumber, markerType: note.markerType } });
    }
  } catch (error) {
    next(error);
  }
});

// Delete color code (admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const colorCode = await ColorCode.findById(req.params.id);
    if (!colorCode) {
      return res.status(404).json({ message: 'Color code not found' });
    }

    const page = await Page.findById(colorCode.page);
    if (page) {
      page.colorCodes = page.colorCodes.filter(cc => cc.toString() !== req.params.id);
      await page.save();
    }

    // Remove all personal marker notes for this color code
    await UserMarkerNote.deleteMany({ colorCode: req.params.id });

    await ColorCode.findByIdAndDelete(req.params.id);
    res.json({ message: 'Color code deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Publish color code (admin only)
router.put('/:id/publish', protect, authorize('admin'), async (req, res, next) => {
  try {
    const colorCode = await ColorCode.findById(req.params.id);
    if (!colorCode) {
      return res.status(404).json({ message: 'Color code not found' });
    }

    colorCode.isPublished = true;
    await colorCode.save();

    res.json({ message: 'Color code published successfully', colorCode });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
