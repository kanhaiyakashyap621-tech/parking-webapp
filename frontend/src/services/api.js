import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';
const AI_BASE = 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto attach JWT tokens
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('parking_jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Global interceptor for session expiry
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('parking_jwt');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const api = {
  // Authentication
  auth: {
    login: async (email, password) => {
      const res = await client.post('/auth/login', { email, password });
      return res.data;
    },
    register: async (name, email, password, role) => {
      const res = await client.post('/auth/register', { name, email, password, role });
      return res.data;
    },
    me: async () => {
      const res = await client.get('/auth/me');
      return res.data;
    },
  },

  // Slots
  slots: {
    getAll: async () => {
      const res = await client.get('/slots');
      return res.data;
    },
    create: async (slotData) => {
      const res = await client.post('/slots', slotData);
      return res.data;
    },
    update: async (id, updateData) => {
      const res = await client.put(`/slots/${id}`, updateData);
      return res.data;
    },
    suggest: async (type) => {
      const res = await client.get('/slots/suggest', { params: { type } });
      return res.data;
    },
  },

  // Entries & Exits
  entries: {
    getAll: async (active) => {
      const res = await client.get('/entries', { params: { active } });
      return res.data;
    },
    createEntry: async (entryData) => {
      const res = await client.post('/entries/entry', entryData);
      return res.data;
    },
    prepareExit: async (lookupData) => {
      const res = await client.post('/entries/exit', lookupData);
      return res.data;
    },
    confirmExit: async (confirmData) => {
      const res = await client.post('/entries/confirm-exit', confirmData);
      return res.data;
    },
    search: async (query) => {
      const res = await client.get('/entries/search', { params: { query } });
      return res.data;
    },
  },

  // Subscriptions (Monthly Passes)
  subscriptions: {
    getAll: async () => {
      const res = await client.get('/subscriptions');
      return res.data;
    },
    createPass: async (passData) => {
      const res = await client.post('/subscriptions', passData);
      return res.data;
    },
    renewPass: async (passId, paymentMethod) => {
      const res = await client.post('/subscriptions/renew', { passId, paymentMethod });
      return res.data;
    },
    checkActive: async (bikeNumber) => {
      const res = await client.get(`/subscriptions/check/${bikeNumber}`);
      return res.data;
    },
  },

  // Payments
  payments: {
    checkout: async (paymentData) => {
      const res = await client.post('/payments/checkout', paymentData);
      return res.data;
    },
    getAnalytics: async () => {
      const res = await client.get('/payments/revenue-analytics');
      return res.data;
    },
  },

  // AI Camera microservice triggers
  ai: {
    getPending: async () => {
      const res = await client.get('/ai-detections/pending');
      return res.data;
    },
    processEvent: async (detectionId, action) => {
      const res = await client.post('/ai-detections/process', { detectionId, action });
      return res.data;
    },
    finalizeEvent: async (detectionId) => {
      const res = await client.post('/ai-detections/finalize', { detectionId });
      return res.data;
    },
    // Simulate CCTV scan by calling Flask microservice
    triggerMockScan: async (mockIndex) => {
      const res = await axios.post(`${AI_BASE}/scan`, { mock_index: mockIndex });
      return res.data;
    },
    getStatus: async () => {
      const res = await axios.get(AI_BASE);
      return res.data;
    }
  },

  // Notifications
  notifications: {
    getAll: async () => {
      const res = await client.get('/notifications');
      return res.data;
    },
    markRead: async (id) => {
      const res = await client.put(`/notifications/${id}/read`);
      return res.data;
    },
    markAllRead: async () => {
      const res = await client.put('/notifications/read-all');
      return res.data;
    },
  },

  // Reports
  reports: {
    getSummary: async () => {
      const res = await client.get('/reports/summary');
      return res.data;
    },
    getExportLogs: async () => {
      const res = await client.get('/reports/export');
      return res.data;
    },
  },
};
