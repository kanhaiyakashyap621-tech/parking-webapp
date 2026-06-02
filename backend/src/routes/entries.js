const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Models & Fallbacks
const ParkingEntry = require('../models/ParkingEntry');
const Slot = require('../models/Slot');
const Subscription = require('../models/Subscription');
const Notification = require('../models/Notification');
const dbFallback = require('../utils/dbFallback');

// Generate unique Parking ID
const generateParkingId = () => {
  return 'PK-' + Math.floor(100000 + Math.random() * 900000);
};

// Generate mock QR ticket
const generateQRData = (parkingId, bikeNumber, entryTime) => {
  const qrObj = { parkingId, bikeNumber, entryTime };
  // Simple Base64 mock representing the QR contents
  return Buffer.from(JSON.stringify(qrObj)).toString('base64');
};

// List all entries (filters: active/history)
router.get('/', auth, async (req, res) => {
  try {
    const { active } = req.query;
    const isMock = dbFallback.getMockMode();
    let entries;

    if (isMock) {
      entries = await dbFallback.entries.find();
    } else {
      entries = await ParkingEntry.find().populate('slotId');
    }

    if (active === 'true') {
      entries = entries.filter(e => !e.exitTime);
    }

    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bike Entry Record
router.post('/entry', auth, async (req, res) => {
  try {
    const { bikeNumber, ownerName, phoneNumber, slotNumber } = req.body;

    if (!bikeNumber || !slotNumber) {
      return res.status(400).json({ message: 'Bike number and slot number are required' });
    }

    const isMock = dbFallback.getMockMode();
    
    // Check if slot exists and is available
    let slot;
    if (isMock) {
      slot = await dbFallback.slots.findOne({ slotNumber });
    } else {
      slot = await Slot.findOne({ slotNumber });
    }

    if (!slot) {
      return res.status(404).json({ message: 'Selected parking slot does not exist' });
    }

    if (slot.status !== 'available') {
      return res.status(400).json({ message: 'Selected slot is currently occupied or under maintenance' });
    }

    // Check duplicate active vehicle entry
    let activeVehicle;
    if (isMock) {
      activeVehicle = await dbFallback.entries.findOne({ bikeNumber, paymentStatus: 'pending' });
    } else {
      activeVehicle = await ParkingEntry.findOne({ bikeNumber, exitTime: { $exists: false } });
    }

    if (activeVehicle) {
      return res.status(400).json({ message: 'Vehicle with this plate number is already registered inside the station' });
    }

    // Check monthly subscription pass
    let hasPass = false;
    let subscription;
    if (isMock) {
      subscription = await dbFallback.subscriptions.findOne({ bikeNumber });
    } else {
      subscription = await Subscription.findOne({ bikeNumber, status: 'active', endDate: { $gte: new Date() } });
    }

    if (subscription && subscription.status === 'active' && new Date(subscription.endDate) >= new Date()) {
      hasPass = true;
    }

    const parkingId = generateParkingId();
    const entryTime = new Date();
    const qrCode = generateQRData(parkingId, bikeNumber, entryTime);

    let newEntry;
    if (isMock) {
      // Create Entry
      newEntry = await dbFallback.entries.create({
        parkingId,
        bikeNumber: bikeNumber.toUpperCase(),
        ownerName: hasPass ? subscription.ownerName : (ownerName || 'Guest'),
        phoneNumber: hasPass ? subscription.phoneNumber : (phoneNumber || ''),
        slotId: slot._id,
        entryTime,
        qrCode,
        paymentStatus: hasPass ? 'paid' : 'pending' // Subscriptions are pre-paid
      });

      // Lock Slot
      await dbFallback.slots.update(slot._id, {
        status: 'occupied',
        assignedEntryId: newEntry._id
      });

      // Trigger Notification
      await dbFallback.notifications.create({
        title: 'Vehicle Checked In',
        message: `Bike ${bikeNumber.toUpperCase()} entered slot ${slot.slotNumber}.`,
        type: 'entry'
      });
    } else {
      // Create Entry Mongoose
      const entryObj = new ParkingEntry({
        parkingId,
        bikeNumber: bikeNumber.toUpperCase(),
        ownerName: hasPass ? subscription.ownerName : (ownerName || 'Guest'),
        phoneNumber: hasPass ? subscription.phoneNumber : (phoneNumber || ''),
        slotId: slot._id,
        entryTime,
        qrCode,
        paymentStatus: hasPass ? 'paid' : 'pending'
      });
      newEntry = await entryObj.save();

      // Lock Slot Mongoose
      slot.status = 'occupied';
      slot.assignedEntryId = newEntry._id;
      await slot.save();

      // Trigger Notification Mongoose
      const notif = new Notification({
        title: 'Vehicle Checked In',
        message: `Bike ${bikeNumber.toUpperCase()} entered slot ${slot.slotNumber}.`,
        type: 'entry'
      });
      await notif.save();
    }

    res.status(201).json({
      message: 'Entry logged successfully',
      entry: newEntry,
      slotNumber: slot.slotNumber,
      hasPass
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bike Exit Calculate
router.post('/exit', auth, async (req, res) => {
  try {
    const { parkingId, bikeNumber } = req.body;

    if (!parkingId && !bikeNumber) {
      return res.status(400).json({ message: 'Parking ID or Bike number is required' });
    }

    const isMock = dbFallback.getMockMode();
    let entry;

    if (isMock) {
      if (parkingId) {
        entry = await dbFallback.entries.findOne({ parkingId });
      } else {
        // Find active entry by plate
        entry = store = dbFallback.store.entries.find(e => e.bikeNumber === bikeNumber.toUpperCase() && !e.exitTime);
      }
    } else {
      const query = parkingId 
        ? { parkingId, exitTime: { $exists: false } } 
        : { bikeNumber: bikeNumber.toUpperCase(), exitTime: { $exists: false } };
      entry = await ParkingEntry.findOne(query).populate('slotId');
    }

    if (!entry || entry.exitTime) {
      return res.status(404).json({ message: 'No active parking session found' });
    }

    // Fetch slot type to determine pricing
    let slotType = 'regular';
    let slotNumber = 'N/A';
    if (isMock) {
      const slot = dbFallback.store.slots.find(s => s._id === entry.slotId);
      if (slot) {
        slotType = slot.type;
        slotNumber = slot.slotNumber;
      }
    } else {
      if (entry.slotId) {
        slotType = entry.slotId.type;
        slotNumber = entry.slotId.slotNumber;
      }
    }

    // Dynamic duration calculation
    const exitTime = new Date();
    const durationMs = exitTime - new Date(entry.entryTime);
    const durationHours = Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60))); // Min 1 hour

    // Pricing tiers: Regular 20/hr, Reserved 40/hr, VIP 60/hr
    let hourlyRate = 20;
    if (slotType === 'reserved') hourlyRate = 40;
    else if (slotType === 'vip') hourlyRate = 60;

    // Check subscription waiver
    let hasPass = false;
    let subscription;
    if (isMock) {
      subscription = await dbFallback.subscriptions.findOne({ bikeNumber: entry.bikeNumber });
    } else {
      subscription = await Subscription.findOne({ bikeNumber: entry.bikeNumber, status: 'active', endDate: { $gte: new Date() } });
    }

    if (subscription && subscription.status === 'active' && new Date(subscription.endDate) >= new Date()) {
      hasPass = true;
    }

    // Waive parking fees entirely for active pass holders
    const finalFee = hasPass ? 0 : (durationHours * hourlyRate);

    // Save temporary details in the response
    res.json({
      parkingId: entry.parkingId,
      bikeNumber: entry.bikeNumber,
      slotNumber,
      entryTime: entry.entryTime,
      exitTime,
      durationHours,
      hourlyRate,
      fee: finalFee,
      hasPass,
      paymentStatus: entry.paymentStatus
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Confirm Bike Exit & Release Slot
router.post('/confirm-exit', auth, async (req, res) => {
  try {
    const { parkingId, fee, paymentMethod } = req.body;

    if (!parkingId) {
      return res.status(400).json({ message: 'Parking ID is required' });
    }

    const isMock = dbFallback.getMockMode();
    let entry;
    let slotId;
    let bikeNumber;

    if (isMock) {
      entry = await dbFallback.entries.findOne({ parkingId });
      if (!entry) return res.status(404).json({ message: 'Parking log not found' });
      
      slotId = entry.slotId;
      bikeNumber = entry.bikeNumber;

      // Update Entry
      await dbFallback.entries.update(entry._id, {
        exitTime: new Date(),
        fee: fee || 0,
        paymentStatus: 'paid'
      });

      // Free Slot
      await dbFallback.slots.update(slotId, {
        status: 'available',
        assignedEntryId: null
      });

      // Create Payment entry if fee > 0
      if (fee > 0) {
        await dbFallback.payments.create({
          entryId: entry._id,
          amount: fee,
          paymentMethod: paymentMethod || 'cash'
        });
      }

      // Add exit notification
      await dbFallback.notifications.create({
        title: 'Vehicle Checked Out',
        message: `Bike ${bikeNumber} exited. Paid ₹${fee || 0} via ${paymentMethod || 'cash'}.`,
        type: 'exit'
      });
    } else {
      entry = await ParkingEntry.findOne({ parkingId, exitTime: { $exists: false } });
      if (!entry) return res.status(404).json({ message: 'Parking session not found' });

      slotId = entry.slotId;
      bikeNumber = entry.bikeNumber;

      entry.exitTime = new Date();
      entry.fee = fee || 0;
      entry.paymentStatus = 'paid';
      await entry.save();

      // Free Slot Mongoose
      const slot = await Slot.findById(slotId);
      if (slot) {
        slot.status = 'available';
        slot.assignedEntryId = null;
        await slot.save();
      }

      // Add Payment Mongoose
      if (fee > 0) {
        const Payment = require('../models/Payment');
        const paymentObj = new Payment({
          paymentId: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
          entryId: entry._id,
          amount: fee,
          paymentMethod: paymentMethod || 'cash'
        });
        await paymentObj.save();
      }

      // Notification Mongoose
      const notif = new Notification({
        title: 'Vehicle Checked Out',
        message: `Bike ${bikeNumber} exited. Paid ₹${fee || 0} via ${paymentMethod || 'cash'}.`,
        type: 'exit'
      });
      await notif.save();
    }

    res.json({
      message: 'Vehicle exit processed and parking slot released',
      parkingId,
      bikeNumber,
      fee: fee || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Search active/all bike entries
router.get('/search', auth, async (req, res) => {
  try {
    const { query } = req.query; // parkingId or bikeNumber
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const isMock = dbFallback.getMockMode();
    let results = [];

    if (isMock) {
      results = dbFallback.store.entries.filter(e => {
        return e.parkingId === query || e.bikeNumber === query.toUpperCase();
      });
    } else {
      results = await ParkingEntry.find({
        $or: [
          { parkingId: query },
          { bikeNumber: query.toUpperCase() }
        ]
      }).populate('slotId');
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
