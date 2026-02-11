import { Router } from 'express';
import { db } from '../index';
import { AuthRequest, requireRole } from '../middleware/auth';
import logger from '../utils/logger';

const router = Router();

// Get dashboard analytics
router.get('/analytics', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const usersSnapshot = await db.collection('users').countDocuments();
    const esimSnapshot = await db.collection('esims').countDocuments();
    const transactionsSnapshot = await db.collection('transactions').countDocuments();

    // Calculate revenue
    const completedTransactions = await db
      .collection('transactions')
      .where('status', '==', 'completed')
      .get();

    let totalRevenue = 0;
    completedTransactions.forEach(doc => {
      totalRevenue += doc.data().amount || 0;
    });

    res.json({
      totalUsers: usersSnapshot,
      totalEsims: esimSnapshot,
      totalTransactions: transactionsSnapshot,
      totalRevenue,
      currency: 'USD',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Get analytics error:', error);
    next(error);
  }
});

// Get audit logs
router.get('/audit-logs', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;

    const snapshot = await db
      .collection('audit_logs')
      .orderBy('timestamp', 'desc')
      .limit(limit + 1)
      .offset(offset)
      .get();

    const logs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({
      logs,
      limit,
      offset,
      total: await db.collection('audit_logs').countDocuments(),
    });
  } catch (error) {
    logger.error('Get audit logs error:', error);
    next(error);
  }
});

// Get system statistics
router.get('/statistics', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const period = req.query.period as string || 'monthly';

    // Calculate dates based on period
    let startDate = new Date();
    if (period === 'daily') {
      startDate.setDate(startDate.getDate() - 1);
    } else if (period === 'weekly') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'monthly') {
      startDate.setMonth(startDate.getMonth() - 1);
    }

    // Get transaction statistics
    const transactions = await db
      .collection('transactions')
      .where('createdAt', '>=', startDate.toISOString())
      .get();

    let totalTransactionAmount = 0;
    const transactionsByType: Record<string, number> = {};

    transactions.forEach(doc => {
      const data = doc.data();
      totalTransactionAmount += data.amount || 0;
      transactionsByType[data.type] = (transactionsByType[data.type] || 0) + 1;
    });

    // Get user statistics
    const users = await db.collection('users').get();
    const usersByRole: Record<string, number> = {};
    let activeUsers = 0;

    users.forEach(doc => {
      const data = doc.data();
      usersByRole[data.role] = (usersByRole[data.role] || 0) + 1;
      if (data.isActive) activeUsers++;
    });

    res.json({
      period,
      startDate: startDate.toISOString(),
      endDate: new Date().toISOString(),
      transactions: {
        total: transactions.size,
        totalAmount: totalTransactionAmount,
        byType: transactionsByType,
      },
      users: {
        total: users.size,
        byRole: usersByRole,
        active: activeUsers,
      },
    });
  } catch (error) {
    logger.error('Get statistics error:', error);
    next(error);
  }
});

// Get system settings
router.get('/settings', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const settingsDoc = await db.collection('system_settings').doc('global').get();
    
    if (!settingsDoc.exists) {
      return res.json({
        maxDataPerPlan: 100,
        maxPlans: 10,
        maintenanceMode: false,
        emailNotificationsEnabled: true,
        analyticsEnabled: true,
        twoFactorAuthRequired: false,
      });
    }

    res.json(settingsDoc.data());
  } catch (error) {
    logger.error('Get settings error:', error);
    next(error);
  }
});

// Update system settings
router.patch('/settings', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const settings = req.body;

    await db.collection('system_settings').doc('global').update({
      ...settings,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.uid,
    });

    // Log the change
    await db.collection('audit_logs').add({
      userId: req.user?.uid,
      action: 'UPDATE_SYSTEM_SETTINGS',
      details: settings,
      timestamp: new Date().toISOString(),
    });

    logger.info(`System settings updated by ${req.user?.uid}`);

    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    logger.error('Update settings error:', error);
    next(error);
  }
});

// Get coverage maps
router.get('/coverage-maps', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const snapshot = await db.collection('coverage_maps').get();
    
    const maps = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(maps);
  } catch (error) {
    logger.error('Get coverage maps error:', error);
    next(error);
  }
});

// Get device compatibility list
router.get('/device-compatibility', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const snapshot = await db.collection('device_compatibility').get();
    
    const devices = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(devices);
  } catch (error) {
    logger.error('Get device compatibility error:', error);
    next(error);
  }
});

// Add device to compatibility list
router.post('/device-compatibility', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const { deviceName, brand, model, supportedOs, notes } = req.body;

    const deviceDoc = {
      deviceName,
      brand,
      model,
      supportedOs,
      notes,
      supported: true,
      createdAt: new Date().toISOString(),
      createdBy: req.user?.uid,
    };

    const docRef = await db.collection('device_compatibility').add(deviceDoc);

    logger.info(`Device compatibility added: ${deviceName}`);

    res.status(201).json({
      message: 'Device compatibility added',
      id: docRef.id,
      device: deviceDoc,
    });
  } catch (error) {
    logger.error('Add device compatibility error:', error);
    next(error);
  }
});

// Get all plans
router.get('/plans', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const snapshot = await db.collection('plans').get();
    
    const plans = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(plans);
  } catch (error) {
    logger.error('Get plans error:', error);
    next(error);
  }
});

// Create plan
router.post('/plans', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const { name, description, dataLimit, price, validity, coverageCountries } = req.body;

    const planData = {
      name,
      description,
      dataLimit,
      price,
      validity, // in days
      coverageCountries,
      createdAt: new Date().toISOString(),
      createdBy: req.user?.uid,
      isActive: true,
    };

    const docRef = await db.collection('plans').add(planData);

    logger.info(`Plan created: ${name}`);

    res.status(201).json({
      message: 'Plan created successfully',
      id: docRef.id,
      plan: planData,
    });
  } catch (error) {
    logger.error('Create plan error:', error);
    next(error);
  }
});

// Update plan
router.patch('/plans/:planId', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const updateData = req.body;

    await db.collection('plans').doc(req.params.planId).update({
      ...updateData,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.uid,
    });

    logger.info(`Plan updated: ${req.params.planId}`);

    res.json({ message: 'Plan updated successfully' });
  } catch (error) {
    logger.error('Update plan error:', error);
    next(error);
  }
});

// Enable maintenance mode
router.post('/maintenance-mode/:enable', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const enable = req.params.enable === 'true';

    await db.collection('system_settings').doc('global').update({
      maintenanceMode: enable,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.uid,
    });

    logger.info(`Maintenance mode ${enable ? 'enabled' : 'disabled'} by ${req.user?.uid}`);

    res.json({
      message: `Maintenance mode ${enable ? 'enabled' : 'disabled'}`,
      maintenanceMode: enable,
    });
  } catch (error) {
    logger.error('Maintenance mode toggle error:', error);
    next(error);
  }
});

export default router;
