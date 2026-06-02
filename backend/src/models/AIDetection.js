const mongoose = require('mongoose');

const aiDetectionSchema = new mongoose.Schema({
  detectionId: {
    type: String,
    required: true,
    unique: true
  },
  bikeNumber: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  confidence: {
    type: Number,
    default: 100
  },
  imagePath: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  processed: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    enum: ['entry', 'exit'],
    default: 'entry'
  }
});

module.exports = mongoose.model('AIDetection', aiDetectionSchema);
