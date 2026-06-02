const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Models & Fallbacks
const AIDetection = require('../models/AIDetection');
const ParkingEntry = require('../models/ParkingEntry');
const Slot = require('../models/Slot');
const Notification = require('../models/Notification');
const dbFallback = require('../utils/dbFallback');

// Post new detection from camera
router.post('/', async (req, res) => {
  try {
    const { bikeNumber, confidence, type, imagePath } = req.body;

    if (!bikeNumber) {
      return res.status(400).json({ message: 'Bike plate number is required' });
    }

    const isMock = dbFallback.getMockMode();
    const cleanPlate = bikeNumber.toUpperCase().trim();
    const detectionId = 'DET-' + Math.floor(100000 + Math.random() * 900000);

    // Analyze if vehicle is currently parked inside
    let isParked = false;
    if (isMock) {
      isParked = dbFallback.store.entries.some(e => e.bikeNumber === cleanPlate && !e.exitTime);
    } else {
      isParked = await ParkingEntry.exists({ bikeNumber: cleanPlate, exitTime: { $exists: false } });
    }

    const actionType = isParked ? 'exit' : 'entry';

    let newDetection;
    if (isMock) {
      newDetection = await dbFallback.aiDetections.create({
        detectionId,
        bikeNumber: cleanPlate,
        confidence: confidence || 95,
        type: actionType,
        imagePath: imagePath || ''
      });

      // Log notification
      await dbFallback.notifications.create({
        title: 'Camera Scan Detected',
        message: `Camera scanned plate ${cleanPlate} (${actionType.toUpperCase()}). Pending operator confirmation.`,
        type: 'ai_alert'
      });
    } else {
      const detObj = new AIDetection({
        detectionId,
        bikeNumber: cleanPlate,
        confidence: confidence || 95,
        type: actionType,
        imagePath: imagePath || ''
      });
      newDetection = await detObj.save();

      const notifObj = new Notification({
        title: 'Camera Scan Detected',
        message: `Camera scanned plate ${cleanPlate} (${actionType.toUpperCase()}). Pending operator confirmation.`,
        type: 'ai_alert'
      });
      await notifObj.save();
    }

    res.status(201).json({
      message: 'AI detection event logged',
      detection: newDetection,
      suggestedAction: actionType
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// List unprocessed detections
router.get('/pending', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let detections;

    if (isMock) {
      detections = dbFallback.store.aiDetections.filter(d => !d.processed);
    } else {
      detections = await AIDetection.find({ processed: false }).sort({ timestamp: -1 });
    }

    res.json(detections);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Process/Approve AI camera event
router.post('/process', auth, async (req, res) => {
  try {
    const { detectionId, action } = req.body; // action: 'approve' or 'reject'

    if (!detectionId || !action) {
      return res.status(400).json({ message: 'Detection ID and action are required' });
    }

    const isMock = dbFallback.getMockMode();
    let detection;

    if (isMock) {
      detection = dbFallback.store.aiDetections.find(d => d.detectionId === detectionId);
    } else {
      detection = await AIDetection.findOne({ detectionId });
    }

    if (!detection || detection.processed) {
      return res.status(404).json({ message: 'Active detection record not found or already processed' });
    }

    if (action === 'reject') {
      if (isMock) {
        await dbFallback.aiDetections.update(detection._id, { processed: true });
      } else {
        detection.processed = true;
        await detection.save();
      }
      return res.json({ message: 'AI camera event discarded successfully' });
    }

    // Approve: Auto entry or exit
    if (detection.type === 'entry') {
      // Suggest closest slot
      let slots;
      if (isMock) slots = await dbFallback.slots.find();
      else slots = await Slot.find();

      let availableSlot = slots.filter(s => s.status === 'available')[0];
      if (!availableSlot) {
        return res.status(400).json({ message: 'No vacant parking slot found to allocate' });
      }

      // Route entry logic
      res.json({
        action: 'entry',
        bikeNumber: detection.bikeNumber,
        slotNumber: availableSlot.slotNumber,
        detectionId: detection.detectionId
      });
    } else {
      // Exiting - prepare exit ticket invoice
      res.json({
        action: 'exit',
        bikeNumber: detection.bikeNumber,
        detectionId: detection.detectionId
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Finalize processed AI log
router.post('/finalize', auth, async (req, res) => {
  try {
    const { detectionId } = req.body;
    const isMock = dbFallback.getMockMode();

    if (isMock) {
      const detection = dbFallback.store.aiDetections.find(d => d.detectionId === detectionId);
      if (detection) {
        await dbFallback.aiDetections.update(detection._id, { processed: true });
      }
    } else {
      await AIDetection.findOneAndUpdate({ detectionId }, { processed: true });
    }
    res.json({ message: 'Detection finalized' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
