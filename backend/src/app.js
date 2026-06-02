const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Route Imports
const authRoutes = require('./routes/auth');
const slotRoutes = require('./routes/slots');
const entryRoutes = require('./routes/entries');
const subscriptionRoutes = require('./routes/subscriptions');
const paymentRoutes = require('./routes/payments');
const aiRoutes = require('./routes/aiDetections');
const notificationRoutes = require('./routes/notifications');
const reportsRoutes = require('./routes/reports');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes Hookup
app.use('/api/auth', authRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/ai-detections', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportsRoutes);

// Root test endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart AI Parking System REST API is online',
    mode: require('./utils/dbFallback').getMockMode() ? 'Mock In-Memory' : 'Production MongoDB'
  });
});

// Central Error Interceptor
app.use(errorHandler);

module.exports = app;
