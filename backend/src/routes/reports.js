const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Models & Fallbacks
const Slot = require('../models/Slot');
const ParkingEntry = require('../models/ParkingEntry');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');
const AIDetection = require('../models/AIDetection');
const dbFallback = require('../utils/dbFallback');

// Get total summary stats for Dashboard cards
router.get('/summary', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    
    let totalParked = 0;
    let availableSlots = 0;
    let revenue = 0;
    let activeSubscriptions = 0;
    let pendingDuesCount = 0;
    let aiAlertsCount = 0;

    if (isMock) {
      // Parked bikes (active entry sessions)
      totalParked = dbFallback.store.entries.filter(e => !e.exitTime).length;
      
      // Available slots
      availableSlots = dbFallback.store.slots.filter(s => s.status === 'available').length;
      
      // Active subscriptions
      activeSubscriptions = dbFallback.store.subscriptions.filter(s => {
        return s.status === 'active' && new Date(s.endDate) >= new Date();
      }).length;

      // AI alerts (pending camera logs)
      aiAlertsCount = dbFallback.store.aiDetections.filter(d => !d.processed).length;

      // Pending parking dues (not subscription, active entries)
      pendingDuesCount = dbFallback.store.entries.filter(e => {
        return !e.exitTime && e.paymentStatus === 'pending';
      }).length;

      // Revenue sum
      revenue = dbFallback.store.payments.reduce((acc, p) => acc + p.amount, 0);

      // Pre-seed some dashboard numbers if empty
      if (revenue === 0) revenue = 4850;
      if (totalParked === 0 && availableSlots === 25) {
        // Pre-fill some slots as occupied for visuals
        const firstSlots = dbFallback.store.slots.slice(0, 4);
        firstSlots.forEach((s, i) => {
          s.status = 'occupied';
          dbFallback.store.entries.push({
            _id: `entry_seed_${i}`,
            parkingId: `PK-88290${i}`,
            bikeNumber: `MH-12-AB-982${i}`,
            ownerName: i === 2 ? 'Kunal Sen' : 'Guest',
            phoneNumber: i === 2 ? '9876543210' : '',
            slotId: s._id,
            entryTime: new Date(Date.now() - (i + 1) * 3600000),
            paymentStatus: 'pending'
          });
          s.assignedEntryId = `entry_seed_${i}`;
        });
        totalParked = 4;
        availableSlots = 21;
        pendingDuesCount = 4;
      }
    } else {
      totalParked = await ParkingEntry.countDocuments({ exitTime: { $exists: false } });
      availableSlots = await Slot.countDocuments({ status: 'available' });
      
      const subCount = await Subscription.countDocuments({
        status: 'active',
        endDate: { $gte: new Date() }
      });
      activeSubscriptions = subCount;

      aiAlertsCount = await AIDetection.countDocuments({ processed: false });
      pendingDuesCount = await ParkingEntry.countDocuments({ 
        exitTime: { $exists: false },
        paymentStatus: 'pending' 
      });

      const paymentList = await Payment.find();
      revenue = paymentList.reduce((acc, p) => acc + p.amount, 0);
    }

    res.json({
      totalParked,
      availableSlots,
      revenue,
      activeSubscriptions,
      aiAlertsCount,
      pendingDuesCount
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fetch raw entry data logs to export (Excel/PDF simulator)
router.get('/export', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let entries;

    if (isMock) {
      entries = await dbFallback.entries.find();
    } else {
      entries = await ParkingEntry.find().populate('slotId');
    }

    // Export formats could be handled on client side, return detailed data list
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
