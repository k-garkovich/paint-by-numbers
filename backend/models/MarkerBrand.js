const mongoose = require('mongoose');

const markerBrandSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    enum: ['Touch', 'Copic', 'Ohuhu', 'Chameleon', 'Prismacolor', 'Other']
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MarkerBrand', markerBrandSchema);
