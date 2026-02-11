// User types
export interface User {
  uid: string;
  email?: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'reseller' | 'user';
  createdAt: string;
  isActive: boolean;
  permissions: string[];
}

export interface AuthUser extends User {
  authToken?: string;
}

// eSIM types
export interface ESim {
  id: string;
  esimId: string;
  userId: string;
  resellerId?: string;
  planId: string;
  deviceType: string;
  qrCode: string;
  status: 'active' | 'inactive' | 'expired';
  createdAt: string;
  activatedAt: string;
  deactivatedAt?: string;
  expiresAt: string;
  dataUsage: number;
  dataLimit: number;
  lastUsageUpdate: string;
}

// Plan types
export interface Plan {
  id: string;
  name: string;
  description: string;
  dataLimit: number;
  price: number;
  validity: number; // in days
  coverageCountries: string[];
  createdAt: string;
  isActive: boolean;
}

// Wallet types
export interface Wallet {
  userId: string;
  balance: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  transactionId: string;
  userId: string;
  resellerId?: string;
  type: 'topup' | 'purchase' | 'refund';
  amount: number;
  currency: string;
  paymentMethod: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentId?: string;
  refundId?: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard types
export interface AdminDashboard {
  totalUsers: number;
  totalEsims: number;
  totalTransactions: number;
  totalRevenue: number;
  currency: string;
}

export interface ResellerDashboard {
  totalCustomers: number;
  totalEsims: number;
  activeEsims: number;
  totalSales: number;
  currency: string;
}

export interface UserDashboard {
  walletBalance: number;
  activeEsims: number;
  totalDataUsage: number;
  recentTransactions: Transaction[];
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Device Compatibility
export interface DeviceCompatibility {
  id: string;
  deviceName: string;
  brand: string;
  model: string;
  supportedOs: string[];
  supported: boolean;
  notes?: string;
  createdAt: string;
}

// Coverage Map
export interface CoverageMap {
  id: string;
  country: string;
  operators: string[];
  coverage: number; // percentage
  dataSpeed: string;
  notes?: string;
}

// Audit Log
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  details: any;
  timestamp: string;
}

// System Settings
export interface SystemSettings {
  maxDataPerPlan: number;
  maxPlans: number;
  maintenanceMode: boolean;
  emailNotificationsEnabled: boolean;
  analyticsEnabled: boolean;
  twoFactorAuthRequired: boolean;
}
