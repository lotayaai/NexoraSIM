// Export types
export * from './types';

// Export API client
export { ApiClient } from './api-client';

// Version
export const VERSION = '1.0.0';

// Constants
export const DEFAULT_API_TIMEOUT = 30000; // 30 seconds
export const DEFAULT_RETRY_COUNT = 3;
export const DEFAULT_RETRY_DELAY = 1000; // 1 second

// Role-based permissions
export const ROLE_PERMISSIONS = {
  admin: [
    'manage_users',
    'manage_resellers',
    'manage_esims',
    'manage_plans',
    'view_analytics',
    'manage_payments',
    'manage_wallet',
    'view_audit_logs',
    'manage_system_settings',
    'generate_qr_codes',
    'manage_device_compatibility',
    'manage_coverage_maps',
  ],
  reseller: [
    'manage_customers',
    'view_esims',
    'view_plans',
    'view_analytics',
    'manage_wallet',
    'generate_qr_codes',
    'view_customer_details',
  ],
  user: [
    'view_profile',
    'manage_wallet',
    'view_esim_details',
    'purchase_plans',
    'view_coverage_maps',
    'view_device_compatibility',
  ],
};

// Device types
export const SUPPORTED_DEVICES = ['iPhone', 'Android', 'Pixel', 'Huawei'];

// Plan categories
export const PLAN_CATEGORIES = ['daily', 'weekly', 'monthly', 'annual'];

// Transaction types
export const TRANSACTION_TYPES = ['topup', 'purchase', 'refund'];

// Transaction statuses
export const TRANSACTION_STATUSES = ['pending', 'completed', 'failed', 'refunded'];

// eSIM statuses
export const ESIM_STATUSES = ['active', 'inactive', 'expired'];

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// Error messages
export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_EXISTS: 'Email already registered',
  USER_NOT_FOUND: 'User not found',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
  INVALID_PLAN: 'Invalid or inactive plan',
  INSUFFICIENT_BALANCE: 'Insufficient wallet balance',
  PAYMENT_FAILED: 'Payment processing failed',
  NETWORK_ERROR: 'Network connection error',
  SERVER_ERROR: 'An unexpected error occurred',
};

// Utility functions
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateTime = (date: string | Date): string => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const calculateDataUsagePercentage = (used: number, limit: number): number => {
  return Math.round((used / limit) * 100);
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};
