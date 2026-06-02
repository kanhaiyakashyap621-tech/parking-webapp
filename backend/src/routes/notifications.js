const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Models & Fallbacks
const Notification = require('../models/Notification');
const dbFallback = require('../utils/dbFallback');

// Get all notifications
router.get('/', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let notifications;

    if (isMock) {
      notifications = await dbFallback.notifications.find();
    } else {
      notifications = await Notification.find().sort({ createdAt: -1 }).limit(50);
    }

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark single notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let updated;

    if (isMock) {
      updated = await dbFallback.notifications.update(req.params.id, { isRead: true });
    } else {
      updated = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    }

    if (!updated) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark all as read
router.put('/read-all', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();

    if (isMock) {
      dbFallback.store.notifications.forEach(n => n.isRead = true);
    } else {
      await Notification.updateMany({ isRead: false }, { isRead: true });
    }

    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
