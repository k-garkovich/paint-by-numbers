const mongoose = require('mongoose');

const userPageProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  page: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page',
    required: true
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  materials: [{
    type: String
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

userPageProgressSchema.index({ user: 1, page: 1 }, { unique: true });

module.exports = mongoose.model('UserPageProgress', userPageProgressSchema);
