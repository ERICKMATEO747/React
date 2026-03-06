export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://192.168.0.98:8000/api',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://192.168.0.98:8000/ws',
  TIMEOUT: 10000
};

// Debug: Log the environment variable
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('API_CONFIG.BASE_URL:', API_CONFIG.BASE_URL);

export const ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  SEND_REGISTRATION_OTP: '/auth/send-registration-otp',
  VERIFY_OTP: '/auth/verify-otp',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  // Admin endpoints
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_STATS: '/admin/stats',
  ADMIN_BUSINESSES: '/admin/businesses',
  ADMIN_USERS: '/admin/users',
  ADMIN_SUBSCRIPTIONS: '/admin/subscriptions',
  ADMIN_PAYMENTS: '/admin/payments',
  ADMIN_PAYMENT_LINKS: '/admin/payment-links',
  ADMIN_BILLING_ALERTS: '/admin/billing/alerts'
};

export const STORAGE_KEYS = {
  TOKEN: 'flevo_token',
  USER: 'flevo_user'
};

export const USER_TYPE_HASH = import.meta.env.VITE_USER_TYPE_HASH || 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456';

export const NOTIFICATION_CONFIG = {
  PERMISSION_STORAGE_KEY: 'flevo_notification_permission',
  ASKED_STORAGE_KEY: 'flevo_notification_asked',
  DENIED_TIME_STORAGE_KEY: 'flevo_notification_denied_time',
  RETRY_DELAY: 7 * 24 * 60 * 60 * 1000 // 1 week
};