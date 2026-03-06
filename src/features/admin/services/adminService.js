import axios from 'axios';
import { API_CONFIG } from '../../../shared/constants/config.js';
import { getStoredAuth } from '../../../shared/utils/auth.js';

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    const { token } = getStoredAuth();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const adminService = {
  // Dashboard
  getDashboard: (params = {}) => api.get('/admin/dashboard', { params }),
  getStats: () => api.get('/admin/stats'),

  // Businesses
  getBusinesses: (params = {}) => api.get('/admin/businesses', { params }),
  createBusiness: (businessData) => api.post('/admin/businesses', businessData),
  updateBusiness: (id, businessData) => api.put(`/admin/businesses/${id}`, businessData),
  deleteBusiness: (id) => api.delete(`/admin/businesses/${id}`),

  // Users
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  createUser: (userData) => api.post('/admin/users', userData),
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),

  // Subscriptions
  getSubscriptions: (params = {}) => api.get('/admin/subscriptions', { params }),
  createSubscription: (subscriptionData) => api.post('/admin/subscriptions', subscriptionData),
  updateSubscription: (id, subscriptionData) => api.put(`/admin/subscriptions/${id}`, subscriptionData),
  renewSubscription: (id) => api.post(`/admin/subscriptions/${id}/renew`),
  grantTrial: (businessId, trialData) => api.post(`/admin/subscriptions/trial`, { business_id: businessId, ...trialData }),

  // Payments
  getPayments: (params = {}) => api.get('/admin/payments', { params }),
  createPayment: (paymentData) => api.post('/admin/payments', paymentData),
  getPaymentLinks: (params = {}) => api.get('/admin/payment-links', { params }),
  createPaymentLink: (linkData) => api.post('/admin/payment-links', linkData),

  // Billing Alerts
  getBillingAlerts: (params = {}) => api.get('/admin/billing/alerts', { params }),
};