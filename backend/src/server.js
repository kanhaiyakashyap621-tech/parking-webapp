const app = require('./app');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dbFallback = require('./utils/dbFallback');
const User = require('./models/User');
const Slot = require('./models/Slot');
const bcrypt = require('bcryptjs');

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-bike-parking';

const seedMongoDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding default users in MongoDB...');
      const adminPassword = bcrypt.hashSync('admin123', 10);
      const staffPassword = bcrypt.hashSync('staff123', 10);

      await User.create([
        {
          name: 'Parking Admin',
          email: 'admin@smartparking.com',
          password: adminPassword,
          role: 'admin'
        },
        {
          name: 'Parking Staff',
          email: 'staff@smartparking.com',
          password: staffPassword,
          role: 'staff'
        }
      ]);
      console.log('Seeded default admin and staff operator accounts in MongoDB.');
    }

    const slotCount = await Slot.countDocuments();
    if (slotCount === 0) {
      console.log('Seeding default slots in MongoDB...');
      const slotsToSeed = [];
      // Floor 1 (Regular slots A-101 to A-110, VIP slots V-101 to V-105)
      for (let i = 1; i <= 10; i++) {
        slotsToSeed.push({ slotNumber: `A-10${i}`, floor: 1, type: 'regular', status: 'available' });
      }
      for (let i = 1; i <= 5; i++) {
        slotsToSeed.push({ slotNumber: `V-10${i}`, floor: 1, type: 'vip', status: 'available' });
      }
      // Floor 2 (Reserved slots R-201 to R-210)
      for (let i = 1; i <= 10; i++) {
        slotsToSeed.push({ slotNumber: `R-20${i}`, floor: 2, type: 'reserved', status: 'available' });
      }
      await Slot.insertMany(slotsToSeed);
      console.log('Seeded default slot layout in MongoDB.');
    }
  } catch (err) {
    console.error('Error seeding MongoDB:', err.message);
  }
};

const startServer = () => {
  app.listen(PORT, () => {
    console.log('==================================================');
    console.log(` SERVER STARTED ON PORT: ${PORT}`);
    console.log(` MODE: ${process.env.NODE_ENV || 'development'}`);
    console.log(` DATABASE: ${dbFallback.getMockMode() ? 'OFFLINE (FALLBACK MOCK IN-MEMORY ACTIVE)' : 'ONLINE (MONGODB)'}`);
    console.log('==================================================');
  });
};

// Database Connection with Fallback
console.log('Connecting to database...');
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 3000 // Quick timeout to fall back fast if database not running
})
.then(async () => {
  console.log('Connected to MongoDB successfully.');
  dbFallback.setMockMode(false);
  await seedMongoDatabase();
  startServer();
})
.catch((err) => {
  console.warn('--------------------------------------------------');
  console.warn('WARNING: Failed to connect to MongoDB database.');
  console.warn('Reason:', err.message);
  console.warn('AUTOMATIC TRIGGER: Initializing in-memory mock fallback state.');
  console.warn('All actions will persist in RAM for absolute safety during reviews.');
  console.warn('--------------------------------------------------');
  
  dbFallback.setMockMode(true);
  startServer();
});
