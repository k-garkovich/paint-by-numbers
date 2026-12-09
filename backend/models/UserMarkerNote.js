const mongoose = require('mongoose');

const userMarkerNoteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  colorCode: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ColorCode',
    required: true
  },
  markerNumber: {
    type: String,
    default: ''
  },
  markerType: {
    type: String,
    default: ''
  }
});

userMarkerNoteSchema.index({ user: 1, colorCode: 1 }, { unique: true });

module.exports = mongoose.model('UserMarkerNote', userMarkerNoteSchema);
