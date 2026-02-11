import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV !== 'production',
  isProduction: process.env.NODE_ENV === 'production',

  // Firebase
  firebaseServiceAccount: JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}'),
  firebaseDatabaseUrl: process.env.FIREBASE_DATABASE_URL,

  // CORS
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5173').split(','),

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',

  // Payment
  stripe: {
    apiKey: process.env.STRIPE_API_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  },

  // Email
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.SMTP_FROM || 'noreply@nexorasim.com',
  },

  // AI
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },

  // Frontend
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiration: process.env.JWT_EXPIRATION || '24h',

  // Rate Limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  },

  // Database
  database: {
    url: process.env.DATABASE_URL,
  },

  // Validation
  validation: {
    minPasswordLength: 6,
    maxPasswordLength: 128,
    phoneNumberPattern: /^\+?[1-9]\d{1,14}$/,
  },

  // Features
  features: {
    maintenanceMode: false,
    emailNotifications: true,
    analyticsEnabled: true,
    twoFactorAuthRequired: false,
  },

  // Timeouts
  timeouts: {
    payment: 30000, // 30 seconds
    email: 10000, // 10 seconds
    database: 5000, // 5 seconds
  },

  // API Keys (external services)
  apiKeys: {
    googleMaps: process.env.GOOGLE_MAPS_API_KEY,
    twilio: process.env.TWILIO_AUTH_TOKEN,
  },

  // Security
  security: {
    bcryptRounds: 10,
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
  },
};

export default config;
