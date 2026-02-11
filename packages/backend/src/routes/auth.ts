import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { auth, db } from '../index';
import { createApiError } from '../middleware/errorHandler';
import logger from '../utils/logger';

const router = Router();

// Sign up
router.post(
  '/signup',
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty(),
    body('lastName').notEmpty(),
    body('role').isIn(['user', 'reseller', 'admin']),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, firstName, lastName, role } = req.body;

      // Create Firebase user
      const userRecord = await auth.createUser({
        email,
        password,
        displayName: `${firstName} ${lastName}`,
      });

      // Store additional user data in Firestore
      const userData = {
        uid: userRecord.uid,
        email,
        firstName,
        lastName,
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
        permissions: getDefaultPermissions(role),
      };

      await db.collection('users').doc(userRecord.uid).set(userData);

      logger.info(`New user registered: ${userRecord.uid}`);

      res.status(201).json({
        message: 'User created successfully',
        uid: userRecord.uid,
      });
    } catch (error) {
      logger.error('Signup error:', error);
      next(error);
    }
  }
);

// Sign in
router.post(
  '/signin',
  [
    body('email').isEmail(),
    body('password').notEmpty(),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // In production, use Firebase REST API or client SDK
      // This is a simplified endpoint
      const user = await auth.getUserByEmail(email);

      logger.info(`User signed in: ${user.uid}`);

      res.json({
        message: 'Sign in successful',
        uid: user.uid,
        email: user.email,
      });
    } catch (error) {
      logger.error('Sign in error:', error);
      res.status(401).json({ error: 'Invalid credentials' });
    }
  }
);

// Create mock admin user
router.post('/create-admin', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const mockAdmins = [
      {
        email: 'admin@nexorasim.com',
        password: 'Admin@123456',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
      },
    ];

    for (const adminData of mockAdmins) {
      try {
        const userRecord = await auth.createUser({
          email: adminData.email,
          password: adminData.password,
          displayName: `${adminData.firstName} ${adminData.lastName}`,
        });

        await db.collection('users').doc(userRecord.uid).set({
          uid: userRecord.uid,
          email: adminData.email,
          firstName: adminData.firstName,
          lastName: adminData.lastName,
          role: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          permissions: getDefaultPermissions('admin'),
        });

        logger.info(`Admin user created: ${userRecord.uid}`);
      } catch (error: any) {
        if (error.code !== 'auth/email-already-exists') {
          throw error;
        }
      }
    }

    res.json({ message: 'Admin accounts ready' });
  } catch (error) {
    logger.error('Create admin error:', error);
    next(error);
  }
});

// Create mock reseller and user accounts
router.post('/create-mock-accounts', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const mockAccounts = [
      {
        email: 'reseller@nexorasim.com',
        password: 'Reseller@123456',
        firstName: 'Reseller',
        lastName: 'Partner',
        role: 'reseller',
      },
      {
        email: 'user@nexorasim.com',
        password: 'User@123456',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      },
    ];

    for (const accountData of mockAccounts) {
      try {
        const userRecord = await auth.createUser({
          email: accountData.email,
          password: accountData.password,
          displayName: `${accountData.firstName} ${accountData.lastName}`,
        });

        await db.collection('users').doc(userRecord.uid).set({
          uid: userRecord.uid,
          email: accountData.email,
          firstName: accountData.firstName,
          lastName: accountData.lastName,
          role: accountData.role,
          createdAt: new Date().toISOString(),
          isActive: true,
          permissions: getDefaultPermissions(accountData.role),
        });

        logger.info(`Mock ${accountData.role} account created: ${userRecord.uid}`);
      } catch (error: any) {
        if (error.code !== 'auth/email-already-exists') {
          throw error;
        }
      }
    }

    res.json({ message: 'Mock accounts created' });
  } catch (error) {
    logger.error('Create mock accounts error:', error);
    next(error);
  }
});

function getDefaultPermissions(role: string): string[] {
  const permissionMap: Record<string, string[]> = {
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

  return permissionMap[role] || [];
}

export default router;
