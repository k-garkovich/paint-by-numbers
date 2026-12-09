const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema({
  painting: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Painting',
    required: true
  },
  pageNumber: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  completed: {
    type: Boolean,
    default: false
  },
  favorited: {
    type: Boolean,
    default: false
  },
  materials: [{
    type: String
  }],
  colorCodes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ColorCode'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Page', pageSchema);
