const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  passId: {
    type: String,
    required: true,
    unique: true
  },
  ownerName: {
    type: String,
    required: true,
    trim: true
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  bikeNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  planName: {
    type: String,
    enum: ['Standard', 'Premium', 'VIP'],
    default: 'Standard'
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastRenewedAt: {
    type: Date
  }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
