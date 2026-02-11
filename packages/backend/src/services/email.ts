import nodemailer from 'nodemailer';
import config from '../config';
import logger from '../utils/logger';

interface EmailTemplate {
  subject: string;
  html: string;
}

const templates: Record<string, (data: any) => EmailTemplate> = {
  welcome: (data: any) => ({
    subject: 'Welcome to NexoraSIM',
    html: `
      <h1>Welcome to NexoraSIM!</h1>
      <p>Hello ${data.firstName} ${data.lastName},</p>
      <p>Thank you for joining NexoraSIM. Your account has been successfully created.</p>
      <p><strong>Account Details:</strong></p>
      <ul>
        <li>Email: ${data.email}</li>
        <li>Role: ${data.role}</li>
      </ul>
      <p><a href="${config.frontendUrl}/login">Click here to log in</a></p>
      <hr />
      <p>If you have any questions, please contact our support team.</p>
    `,
  }),

  topup_success: (data: any) => ({
    subject: 'Wallet Top-Up Successful',
    html: `
      <h1>Top-Up Successful</h1>
      <p>Hello ${data.firstName},</p>
      <p>Your wallet has been successfully topped up.</p>
      <p><strong>Transaction Details:</strong></p>
      <ul>
        <li>Amount: ${data.currency} ${data.amount}</li>
        <li>Transaction ID: ${data.transactionId}</li>
        <li>Date: ${new Date(data.date).toLocaleString()}</li>
      </ul>
      <p><strong>New Balance:</strong> ${data.currency} ${data.newBalance}</p>
      <p><a href="${config.frontendUrl}/wallet">View Wallet</a></p>
      <hr />
      <p>Thank you for using NexoraSIM.</p>
    `,
  }),

  topup_failed: (data: any) => ({
    subject: 'Wallet Top-Up Failed',
    html: `
      <h1>Top-Up Failed</h1>
      <p>Hello ${data.firstName},</p>
      <p>Unfortunately, your recent top-up attempt failed.</p>
      <p><strong>Details:</strong></p>
      <ul>
        <li>Amount: ${data.currency} ${data.amount}</li>
        <li>Transaction ID: ${data.transactionId}</li>
        <li>Reason: ${data.reason}</li>
      </ul>
      <p><a href="${config.frontendUrl}/wallet/retry">Try Again</a></p>
      <p>If you continue to experience issues, please <a href="mailto:support@nexorasim.com">contact support</a>.</p>
      <hr />
    `,
  }),

  esim_activated: (data: any) => ({
    subject: 'eSIM Successfully Activated',
    html: `
      <h1>eSIM Activated</h1>
      <p>Hello ${data.firstName},</p>
      <p>Your eSIM profile has been successfully activated.</p>
      <p><strong>eSIM Details:</strong></p>
      <ul>
        <li>Device: ${data.deviceType}</li>
        <li>Plan: ${data.planName}</li>
        <li>Data Limit: ${data.dataLimit} GB</li>
        <li>Valid Until: ${new Date(data.expiresAt).toLocaleDateString()}</li>
      </ul>
      <p><a href="${config.frontendUrl}/esims/${data.esimId}">View eSIM</a></p>
      <hr />
      <p>Coverage is available in ${data.countries.length} countries.</p>
    `,
  }),

  esim_expiring: (data: any) => ({
    subject: 'eSIM Expiring Soon',
    html: `
      <h1>eSIM Expiring Soon</h1>
      <p>Hello ${data.firstName},</p>
      <p>Your eSIM will expire on ${new Date(data.expiresAt).toLocaleDateString()}.</p>
      <p><strong>Current Status:</strong></p>
      <ul>
        <li>Data Used: ${data.dataUsage} GB / ${data.dataLimit} GB</li>
        <li>Days Remaining: ${data.daysRemaining}</li>
      </ul>
      <p><a href="${config.frontendUrl}/plans">Purchase a New Plan</a></p>
      <hr />
      <p>Renew now to maintain continuous service.</p>
    `,
  }),

  refund_processed: (data: any) => ({
    subject: 'Refund Processed',
    html: `
      <h1>Refund Processed</h1>
      <p>Hello ${data.firstName},</p>
      <p>Your refund has been successfully processed.</p>
      <p><strong>Refund Details:</strong></p>
      <ul>
        <li>Original Transaction: ${data.originalTransactionId}</li>
        <li>Refund Amount: ${data.currency} ${data.amount}</li>
        <li>Refund ID: ${data.refundId}</li>
        <li>Date Processed: ${new Date().toLocaleString()}</li>
      </ul>
      <p><strong>New Balance:</strong> ${data.currency} ${data.newBalance}</p>
      <p>The refund may take 3-5 business days to appear in your original payment method.</p>
      <hr />
    `,
  }),

  customer_added: (data: any) => ({
    subject: 'New Customer Added - NexoraSIM Reseller',
    html: `
      <h1>New Customer Added</h1>
      <p>Hello ${data.resellerName},</p>
      <p>A new customer has been added to your account.</p>
      <p><strong>Customer Details:</strong></p>
      <ul>
        <li>Name: ${data.customerName}</li>
        <li>Email: ${data.customerEmail}</li>
        <li>Country: ${data.customerCountry}</li>
      </ul>
      <p><a href="${config.frontendUrl}/reseller/customers/${data.customerId}">View Customer</a></p>
      <hr />
      <p>Manage your customers from your reseller dashboard.</p>
    `,
  }),

  password_reset: (data: any) => ({
    subject: 'Reset Your Password - NexoraSIM',
    html: `
      <h1>Password Reset Request</h1>
      <p>Hello ${data.firstName},</p>
      <p>You requested to reset your password. Click the link below to proceed:</p>
      <p><a href="${config.frontendUrl}/reset-password?token=${data.resetToken}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <hr />
      <p>For security reasons, never share this link with anyone.</p>
    `,
  }),

  two_factor_code: (data: any) => ({
    subject: 'Your Two-Factor Authentication Code',
    html: `
      <h1>Two-Factor Authentication</h1>
      <p>Hello ${data.firstName},</p>
      <p>Your two-factor authentication code is:</p>
      <h2 style="text-align: center; letter-spacing: 5px; font-family: monospace; font-size: 32px;">${data.code}</h2>
      <p>This code will expire in 10 minutes.</p>
      <p>Do not share this code with anyone.</p>
      <hr />
    `,
  }),

  system_alert: (data: any) => ({
    subject: `System Alert: ${data.alertType}`,
    html: `
      <h1>System Alert</h1>
      <p>Alert Type: <strong>${data.alertType}</strong></p>
      <p>Severity: <strong>${data.severity}</strong></p>
      <p>Message: ${data.message}</p>
      <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
      <p><a href="${config.frontendUrl}/admin/alerts">View Details</a></p>
      <hr />
      <p>This is an automated alert from NexoraSIM system.</p>
    `,
  }),
};

class EmailService {
  private transporter: any;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.password,
      },
    });
  }

  async send(to: string, templateName: string, data: any): Promise<boolean> {
    try {
      if (!templates[templateName]) {
        logger.error(`Email template not found: ${templateName}`);
        return false;
      }

      const template = templates[templateName](data);

      const mailOptions = {
        from: config.smtp.from,
        to,
        subject: template.subject,
        html: template.html,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent to ${to} with template ${templateName}`);
      return true;
    } catch (error) {
      logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  async sendWelcome(email: string, firstName: string, lastName: string, role: string): Promise<boolean> {
    return this.send(email, 'welcome', { firstName, lastName, email, role });
  }

  async sendTopupSuccess(email: string, firstName: string, amount: number, currency: string, transactionId: string, newBalance: number): Promise<boolean> {
    return this.send(email, 'topup_success', {
      firstName,
      amount,
      currency,
      transactionId,
      newBalance,
      date: new Date(),
    });
  }

  async sendTopupFailed(email: string, firstName: string, amount: number, currency: string, transactionId: string, reason: string): Promise<boolean> {
    return this.send(email, 'topup_failed', {
      firstName,
      amount,
      currency,
      transactionId,
      reason,
    });
  }

  async sendEsimActivated(email: string, firstName: string, esimId: string, deviceType: string, planName: string, dataLimit: number, expiresAt: string, countries: string[]): Promise<boolean> {
    return this.send(email, 'esim_activated', {
      firstName,
      esimId,
      deviceType,
      planName,
      dataLimit,
      expiresAt,
      countries,
    });
  }

  async sendEsimExpiring(email: string, firstName: string, expiresAt: string, dataUsage: number, dataLimit: number, daysRemaining: number): Promise<boolean> {
    return this.send(email, 'esim_expiring', {
      firstName,
      expiresAt,
      dataUsage,
      dataLimit,
      daysRemaining,
    });
  }

  async sendRefundProcessed(email: string, firstName: string, originalTransactionId: string, amount: number, currency: string, refundId: string, newBalance: number): Promise<boolean> {
    return this.send(email, 'refund_processed', {
      firstName,
      originalTransactionId,
      amount,
      currency,
      refundId,
      newBalance,
    });
  }

  async sendPasswordReset(email: string, firstName: string, resetToken: string): Promise<boolean> {
    return this.send(email, 'password_reset', {
      firstName,
      resetToken,
    });
  }

  async sendTwoFactorCode(email: string, firstName: string, code: string): Promise<boolean> {
    return this.send(email, 'two_factor_code', {
      firstName,
      code,
    });
  }

  async sendSystemAlert(email: string, alertType: string, severity: string, message: string): Promise<boolean> {
    return this.send(email, 'system_alert', {
      alertType,
      severity,
      message,
    });
  }
}

export default new EmailService();
