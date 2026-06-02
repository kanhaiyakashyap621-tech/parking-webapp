const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Models & Fallbacks
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const dbFallback = require('../utils/dbFallback');

const PLANS = {
  Standard: { price: 300, durationDays: 30 },
  Premium: { price: 600, durationDays: 30 },
  VIP: { price: 1000, durationDays: 30 }
};

// Get all subscriptions
router.get('/', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let subscriptions;
    if (isMock) {
      subscriptions = await dbFallback.subscriptions.find();
    } else {
      subscriptions = await Subscription.find();
    }
    res.json(subscriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Register new monthly pass
router.post('/', auth, async (req, res) => {
  try {
    const { ownerName, phoneNumber, bikeNumber, planName } = req.body;

    if (!ownerName || !phoneNumber || !bikeNumber || !planName) {
      return res.status(400).json({ message: 'All registration fields are required' });
    }

    if (!PLANS[planName]) {
      return res.status(400).json({ message: 'Invalid plan selected' });
    }

    const isMock = dbFallback.getMockMode();
    let existingSub;
    if (isMock) {
      existingSub = await dbFallback.subscriptions.findOne({ bikeNumber });
    } else {
      existingSub = await Subscription.findOne({ bikeNumber, status: 'active' });
    }

    if (existingSub) {
      return res.status(400).json({ message: 'An active subscription pass already exists for this bike plate' });
    }

    const price = PLANS[planName].price;
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + PLANS[planName].durationDays);

    const passId = 'PASS-' + Math.floor(100000 + Math.random() * 900000);

    let newSub;
    if (isMock) {
      newSub = await dbFallback.subscriptions.create({
        passId,
        ownerName,
        phoneNumber,
        bikeNumber: bikeNumber.toUpperCase(),
        planName,
        startDate,
        endDate,
        price
      });

      // Track purchase transaction
      await dbFallback.payments.create({
        subscriptionId: newSub._id,
        amount: price,
        paymentMethod: 'online'
      });

      // System notification
      await dbFallback.notifications.create({
        title: 'Monthly Pass Created',
        message: `Pass issued to ${ownerName} for plate ${bikeNumber.toUpperCase()} (${planName} Plan).`,
        type: 'expiry'
      });
    } else {
      const subObj = new Subscription({
        passId,
        ownerName,
        phoneNumber,
        bikeNumber: bikeNumber.toUpperCase(),
        planName,
        startDate,
        endDate,
        price
      });
      newSub = await subObj.save();

      // Mongoose Payment
      const paymentObj = new Payment({
        paymentId: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
        subscriptionId: newSub._id,
        amount: price,
        paymentMethod: 'online'
      });
      await paymentObj.save();

      // Mongoose Notification
      const notif = new Notification({
        title: 'Monthly Pass Created',
        message: `Pass issued to ${ownerName} for plate ${bikeNumber.toUpperCase()} (${planName} Plan).`,
        type: 'expiry'
      });
      await notif.save();
    }

    res.status(201).json({
      message: 'Monthly pass registered successfully',
      subscription: newSub
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Renew subscription pass
router.post('/renew', auth, async (req, res) => {
  try {
    const { passId, paymentMethod } = req.body;
    if (!passId) {
      return res.status(400).json({ message: 'Pass ID is required for renewal' });
    }

    const isMock = dbFallback.getMockMode();
    let subscription;

    if (isMock) {
      subscription = dbFallback.store.subscriptions.find(s => s.passId === passId);
    } else {
      subscription = await Subscription.findOne({ passId });
    }

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription pass not found' });
    }

    const plan = PLANS[subscription.planName];
    const newEndDate = new Date(subscription.endDate);
    
    // Extend end date by 30 days
    if (newEndDate < new Date()) {
      // If already expired, start from today
      newEndDate.setTime(new Date().getTime());
    }
    newEndDate.setDate(newEndDate.getDate() + plan.durationDays);

    let updatedSub;
    if (isMock) {
      updatedSub = await dbFallback.subscriptions.update(subscription._id, {
        endDate: newEndDate,
        status: 'active',
        lastRenewedAt: new Date()
      });

      await dbFallback.payments.create({
        subscriptionId: subscription._id,
        amount: plan.price,
        paymentMethod: paymentMethod || 'online'
      });

      await dbFallback.notifications.create({
        title: 'Monthly Pass Renewed',
        message: `Subscription ${passId} renewed until ${newEndDate.toLocaleDateString()} via ${paymentMethod || 'online'}.`,
        type: 'expiry'
      });
    } else {
      subscription.endDate = newEndDate;
      subscription.status = 'active';
      subscription.lastRenewedAt = new Date();
      updatedSub = await subscription.save();

      const paymentObj = new Payment({
        paymentId: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
        subscriptionId: subscription._id,
        amount: plan.price,
        paymentMethod: paymentMethod || 'online'
      });
      await paymentObj.save();

      const notif = new Notification({
        title: 'Monthly Pass Renewed',
        message: `Subscription ${passId} renewed until ${newEndDate.toLocaleDateString()} via ${paymentMethod || 'online'}.`,
        type: 'expiry'
      });
      await notif.save();
    }

    res.json({
      message: 'Monthly pass renewed successfully',
      subscription: updatedSub
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check subscription active status by vehicle
router.get('/check/:bikeNumber', auth, async (req, res) => {
  try {
    const isMock = dbFallback.getMockMode();
    let subscription;

    if (isMock) {
      subscription = await dbFallback.subscriptions.findOne({ bikeNumber: req.params.bikeNumber });
    } else {
      subscription = await Subscription.findOne({
        bikeNumber: req.params.bikeNumber.toUpperCase(),
        status: 'active',
        endDate: { $gte: new Date() }
      });
    }

    const isActive = subscription && subscription.status === 'active' && new Date(subscription.endDate) >= new Date();
    
    res.json({
      isActive,
      subscription: isActive ? subscription : null
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
