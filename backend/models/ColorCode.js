const mongoose = require('mongoose');

const colorCodeSchema = new mongoose.Schema({
  page: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page',
    required: true
  },
  painting: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Painting',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  colorCode: {
    type: String,
    required: true
  },
  hexColor: {
    type: String,
    required: true,
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color']
  },
  markerNumber: {
    type: String,
    default: ''
  },
  markerType: {
    type: String,
    default: ''
  },
  markerBrand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MarkerBrand',
    default: null
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ColorCode', colorCodeSchema);
