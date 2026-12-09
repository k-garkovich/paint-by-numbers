const mongoose = require('mongoose');

const paintingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  coverImage: {
    type: String,
    required: true
  },
  pages: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page'
  }],
  favorited: {
    type: Boolean,
    default: false
  },
  totalPages: {
    type: Number,
    required: true,
    min: 1
  },
  completedPages: {
    type: Number,
    default: 0
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  sourceTemplate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Painting',
    default: null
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

module.exports = mongoose.model('Painting', paintingSchema);
