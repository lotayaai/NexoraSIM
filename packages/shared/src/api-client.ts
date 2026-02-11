import axios, { AxiosInstance, AxiosError } from 'axios';

export class ApiClient {
  private static instance: AxiosInstance;

  static initialize(baseURL: string, token?: string) {
    this.instance = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (token) {
      this.setAuthToken(token);
    }

    // Response interceptor for error handling
    this.instance.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          // Handle unauthorized
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  static setAuthToken(token: string) {
    this.instance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  static clearAuthToken() {
    delete this.instance.defaults.headers.common['Authorization'];
  }

  // Auth endpoints
  static async signup(email: string, password: string, firstName: string, lastName: string, role: string) {
    return this.instance.post('/auth/signup', {
      email,
      password,
      firstName,
      lastName,
      role,
    });
  }

  static async signin(email: string, password: string) {
    return this.instance.post('/auth/signin', {
      email,
      password,
    });
  }

  // User endpoints
  static async getUserProfile() {
    return this.instance.get('/users/profile');
  }

  static async updateUserProfile(data: any) {
    return this.instance.put('/users/profile', data);
  }

  static async getAllUsers() {
    return this.instance.get('/users');
  }

  static async getUserById(userId: string) {
    return this.instance.get(`/users/${userId}`);
  }

  static async updateUserStatus(userId: string, isActive: boolean) {
    return this.instance.patch(`/users/${userId}/status`, { isActive });
  }

  static async updateUserRole(userId: string, role: string) {
    return this.instance.patch(`/users/${userId}/role`, { role });
  }

  // eSIM endpoints
  static async getMyEsims() {
    return this.instance.get('/esim/my-esims');
  }

  static async getAllEsims() {
    return this.instance.get('/esim');
  }

  static async getEsimDetails(esimId: string) {
    return this.instance.get(`/esim/${esimId}`);
  }

  static async createEsim(data: any) {
    return this.instance.post('/esim', data);
  }

  static async updateEsimPlan(esimId: string, planId: string) {
    return this.instance.patch(`/esim/${esimId}/plan`, { planId });
  }

  static async getEsimQrCode(esimId: string) {
    return this.instance.get(`/esim/${esimId}/qr-code`);
  }

  static async regenerateQrCode(esimId: string) {
    return this.instance.post(`/esim/${esimId}/regenerate-qr`);
  }

  static async deactivateEsim(esimId: string) {
    return this.instance.post(`/esim/${esimId}/deactivate`);
  }

  // Wallet endpoints
  static async getWalletBalance() {
    return this.instance.get('/wallet/balance');
  }

  static async getTransactionHistory() {
    return this.instance.get('/wallet/transactions');
  }

  static async topupWallet(amount: number, currency: string, paymentMethod: string) {
    return this.instance.post('/wallet/topup', {
      amount,
      currency,
      paymentMethod,
    });
  }

  static async processRefund(transactionId: string, reason: string) {
    return this.instance.post(`/wallet/refund/${transactionId}`, { reason });
  }

  // Admin endpoints
  static async getAdminAnalytics() {
    return this.instance.get('/admin/analytics');
  }

  static async getAuditLogs(limit?: number, offset?: number) {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    return this.instance.get(`/admin/audit-logs?${params.toString()}`);
  }

  static async getSystemStatistics(period?: string) {
    return this.instance.get(`/admin/statistics?period=${period || 'monthly'}`);
  }

  static async getSystemSettings() {
    return this.instance.get('/admin/settings');
  }

  static async updateSystemSettings(settings: any) {
    return this.instance.patch('/admin/settings', settings);
  }

  static async getCoverageMaps() {
    return this.instance.get('/admin/coverage-maps');
  }

  static async getDeviceCompatibility() {
    return this.instance.get('/admin/device-compatibility');
  }

  static async addDeviceCompatibility(data: any) {
    return this.instance.post('/admin/device-compatibility', data);
  }

  static async getPlans() {
    return this.instance.get('/admin/plans');
  }

  static async createPlan(data: any) {
    return this.instance.post('/admin/plans', data);
  }

  static async updatePlan(planId: string, data: any) {
    return this.instance.patch(`/admin/plans/${planId}`, data);
  }

  static async enableMaintenanceMode(enable: boolean) {
    return this.instance.post(`/admin/maintenance-mode/${enable}`);
  }

  // Reseller endpoints
  static async getResellerDashboard(resellerId?: string) {
    const params = resellerId ? `?resellerId=${resellerId}` : '';
    return this.instance.get(`/reseller/dashboard${params}`);
  }

  static async getResellerCustomers(resellerId?: string) {
    const params = resellerId ? `?resellerId=${resellerId}` : '';
    return this.instance.get(`/reseller/customers${params}`);
  }

  static async getCustomerDetails(customerId: string) {
    return this.instance.get(`/reseller/customers/${customerId}`);
  }

  static async addCustomer(data: any) {
    return this.instance.post('/reseller/customers', data);
  }

  static async getResellerEsims() {
    return this.instance.get('/reseller/esims');
  }

  static async getCustomerUsage(customerId: string) {
    return this.instance.get(`/reseller/customers/${customerId}/usage`);
  }

  static async getSalesReport(period?: string, resellerId?: string) {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (resellerId) params.append('resellerId', resellerId);
    return this.instance.get(`/reseller/sales-report?${params.toString()}`);
  }

  static async getCommission() {
    return this.instance.get('/reseller/commission');
  }

  static getInstance(): AxiosInstance {
    return this.instance;
  }
}
