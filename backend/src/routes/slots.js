const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');

// Models & Fallbacks
const Slot = require('../models/Slot');
const dbFallback = require('../utils/dbFallback');

// Get all slots
router.get('/', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let slots;
    if (isMock) {
      slots = await dbFallback.slots.find();
    } else {
      slots = await Slot.find();
    }
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new slot (Admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { slotNumber, floor, type } = req.body;

    if (!slotNumber || !floor) {
      return res.status(400).json({ message: 'Slot number and floor are required' });
    }

    const isMock = dbFallback.getMockMode();
    let existingSlot;
    if (isMock) {
      existingSlot = await dbFallback.slots.findOne({ slotNumber });
    } else {
      existingSlot = await Slot.findOne({ slotNumber });
    }

    if (existingSlot) {
      return res.status(400).json({ message: 'Slot number already exists' });
    }

    let newSlot;
    if (isMock) {
      newSlot = await dbFallback.slots.create({ slotNumber, floor, type: type || 'regular' });
    } else {
      const slot = new Slot({ slotNumber, floor, type: type || 'regular' });
      newSlot = await slot.save();
    }

    res.status(201).json(newSlot);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update slot status (maintenance, etc.)
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, type } = req.body;
    const isMock = dbFallback.getMockMode();
    let updatedSlot;

    if (isMock) {
      updatedSlot = await dbFallback.slots.update(req.params.id, { status, type });
    } else {
      updatedSlot = await Slot.findByIdAndUpdate(
        req.params.id,
        { status, type },
        { new: true }
      );
    }

    if (!updatedSlot) {
      return res.status(404).json({ message: 'Slot not found' });
    }

    res.json(updatedSlot);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Auto-suggest closest available slot
router.get('/suggest', auth, async (req, res) => {
  try {
    const { type } = req.query; // 'regular', 'reserved', 'vip'
    const isMock = dbFallback.getMockMode();
    let slots;

    if (isMock) {
      slots = await dbFallback.slots.find();
    } else {
      slots = await Slot.find();
    }

    // Filter available slots
    let availableSlots = slots.filter(s => s.status === 'available');

    // Filter by type if provided
    if (type) {
      availableSlots = availableSlots.filter(s => s.type === type);
    }

    if (availableSlots.length === 0) {
      return res.status(404).json({ message: 'No slots available' });
    }

    // Sort: Nearest floor first, then alphabetical slotNumber
    availableSlots.sort((a, b) => {
      if (a.floor !== b.floor) {
        return a.floor - b.floor;
      }
      return a.slotNumber.localeCompare(b.slotNumber);
    });

    res.json(availableSlots[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
