const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// In-memory collections
const store = {
  users: [],
  slots: [],
  entries: [],
  payments: [],
  subscriptions: [],
  notifications: [],
  aiDetections: []
};

// Seed default slots if empty
const seedDefaultSlots = () => {
  if (store.slots.length > 0) return;
  
  // Floor 1 (Regular slots A-101 to A-110, VIP slots V-101 to V-105)
  for (let i = 1; i <= 10; i++) {
    store.slots.push({
      _id: `slot_a10${i}`,
      slotNumber: `A-10${i}`,
      floor: 1,
      type: 'regular',
      status: 'available',
      assignedEntryId: null
    });
  }
  for (let i = 1; i <= 5; i++) {
    store.slots.push({
      _id: `slot_v10${i}`,
      slotNumber: `V-10${i}`,
      floor: 1,
      type: 'vip',
      status: 'available',
      assignedEntryId: null
    });
  }

  // Floor 2 (Reserved slots R-201 to R-210)
  for (let i = 1; i <= 10; i++) {
    store.slots.push({
      _id: `slot_r20${i}`,
      slotNumber: `R-20${i}`,
      floor: 2,
      type: 'reserved',
      status: 'available',
      assignedEntryId: null
    });
  }
};

// Seed default admin and staff user
const seedDefaultUsers = () => {
  if (store.users.length > 0) return;
  
  const adminPassword = bcrypt.hashSync('admin123', 10);
  const staffPassword = bcrypt.hashSync('staff123', 10);

  store.users.push({
    _id: 'user_admin',
    name: 'Parking Admin',
    email: 'admin@smartparking.com',
    password: adminPassword,
    role: 'admin',
    createdAt: new Date()
  });

  store.users.push({
    _id: 'user_staff',
    name: 'Parking Staff',
    email: 'staff@smartparking.com',
    password: staffPassword,
    role: 'staff',
    createdAt: new Date()
  });
};

// Seed default notifications
const seedDefaultNotifications = () => {
  store.notifications.push({
    _id: uuidv4(),
    title: 'System Active',
    message: 'Smart AI Parking System initialized successfully.',
    type: 'ai_alert',
    isRead: false,
    createdAt: new Date()
  });
};

let useMock = false;

const setMockMode = (value) => {
  useMock = value;
  if (value) {
    seedDefaultSlots();
    seedDefaultUsers();
    seedDefaultNotifications();
  }
};

const getMockMode = () => useMock;

module.exports = {
  store,
  setMockMode,
  getMockMode,
  seedDefaultSlots,
  seedDefaultUsers,
  
  // User Helpers
  users: {
    find: async () => store.users,
    findOne: async (query) => store.users.find(u => u.email === query.email),
    findById: async (id) => store.users.find(u => u._id === id),
    create: async (data) => {
      const newUser = { _id: uuidv4(), createdAt: new Date(), ...data };
      store.users.push(newUser);
      return newUser;
    }
  },

  // Slot Helpers
  slots: {
    find: async () => store.slots,
    findById: async (id) => store.slots.find(s => s._id === id),
    findOne: async (query) => store.slots.find(s => s.slotNumber === query.slotNumber),
    create: async (data) => {
      const newSlot = { _id: uuidv4(), status: 'available', assignedEntryId: null, ...data };
      store.slots.push(newSlot);
      return newSlot;
    },
    update: async (id, updateData) => {
      const slotIndex = store.slots.findIndex(s => s._id === id);
      if (slotIndex !== -1) {
        store.slots[slotIndex] = { ...store.slots[slotIndex], ...updateData };
        return store.slots[slotIndex];
      }
      return null;
    }
  },

  // Entry Helpers
  entries: {
    find: async () => store.entries,
    findById: async (id) => store.entries.find(e => e._id === id),
    findOne: async (query) => {
      return store.entries.find(e => {
        if (query.parkingId) return e.parkingId === query.parkingId;
        if (query.bikeNumber && query.paymentStatus) {
          return e.bikeNumber === query.bikeNumber && e.paymentStatus === query.paymentStatus;
        }
        if (query.bikeNumber) return e.bikeNumber === query.bikeNumber;
        return false;
      });
    },
    create: async (data) => {
      const newEntry = { _id: uuidv4(), entryTime: new Date(), fee: 0, paymentStatus: 'pending', ...data };
      store.entries.push(newEntry);
      return newEntry;
    },
    update: async (id, updateData) => {
      const idx = store.entries.findIndex(e => e._id === id);
      if (idx !== -1) {
        store.entries[idx] = { ...store.entries[idx], ...updateData };
        return store.entries[idx];
      }
      return null;
    }
  },

  // Subscription Helpers
  subscriptions: {
    find: async () => store.subscriptions,
    findOne: async (query) => store.subscriptions.find(s => s.bikeNumber === query.bikeNumber),
    create: async (data) => {
      const newSub = { _id: uuidv4(), status: 'active', createdAt: new Date(), ...data };
      store.subscriptions.push(newSub);
      return newSub;
    },
    update: async (id, updateData) => {
      const idx = store.subscriptions.findIndex(s => s._id === id);
      if (idx !== -1) {
        store.subscriptions[idx] = { ...store.subscriptions[idx], ...updateData };
        return store.subscriptions[idx];
      }
      return null;
    }
  },

  // Payment Helpers
  payments: {
    find: async () => store.payments,
    create: async (data) => {
      const newPayment = { _id: uuidv4(), transactionTime: new Date(), status: 'completed', ...data };
      store.payments.push(newPayment);
      return newPayment;
    }
  },

  // Notification Helpers
  notifications: {
    find: async () => store.notifications.sort((a, b) => b.createdAt - a.createdAt),
    create: async (data) => {
      const newNotif = { _id: uuidv4(), isRead: false, createdAt: new Date(), ...data };
      store.notifications.push(newNotif);
      return newNotif;
    },
    update: async (id, updateData) => {
      const idx = store.notifications.findIndex(n => n._id === id);
      if (idx !== -1) {
        store.notifications[idx] = { ...store.notifications[idx], ...updateData };
        return store.notifications[idx];
      }
      return null;
    }
  },

  // AI Detection Helpers
  aiDetections: {
    find: async () => store.aiDetections,
    create: async (data) => {
      const newDet = { _id: uuidv4(), timestamp: new Date(), processed: false, confidence: 95, ...data };
      store.aiDetections.push(newDet);
      return newDet;
    },
    update: async (id, updateData) => {
      const idx = store.aiDetections.findIndex(d => d._id === id);
      if (idx !== -1) {
        store.aiDetections[idx] = { ...store.aiDetections[idx], ...updateData };
        return store.aiDetections[idx];
      }
      return null;
    }
  }
};
