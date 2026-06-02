const mongoose = require('mongoose');

const parkingEntrySchema = new mongoose.Schema({
  parkingId: {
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
  ownerName: {
    type: String,
    default: 'Guest'
  },
  phoneNumber: {
    type: String,
    default: ''
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Slot',
    required: true
  },
  entryTime: {
    type: Date,
    default: Date.now
  },
  exitTime: {
    type: Date
  },
  fee: {
    type: Number,
    default: 0
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'due'],
    default: 'pending'
  },
  qrCode: {
    type: String
  },
  vehicleImagePath: {
    type: String
  }
});

module.exports = mongoose.model('ParkingEntry', parkingEntrySchema);
