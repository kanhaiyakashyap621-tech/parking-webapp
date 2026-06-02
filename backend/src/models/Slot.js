const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  slotNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  floor: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['regular', 'reserved', 'vip'],
    default: 'regular'
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available'
  },
  assignedEntryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingEntry',
    default: null
  }
});

module.exports = mongoose.model('Slot', slotSchema);
