import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../index';
import { AuthRequest, requireRole } from '../middleware/auth';
import logger from '../utils/logger';

const router = Router();

// Get reseller dashboard data
router.get('/dashboard', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const resellerId = req.user.role === 'reseller' ? req.user.uid : (req.query.resellerId as string);

    if (!resellerId) {
      return res.status(400).json({ error: 'Reseller ID required' });
    }

    // Get customers count
    const customersSnapshot = await db
      .collection('reseller_customers')
      .where('resellerId', '==', resellerId)
      .get();

    // Get total eSIMs
    const esimSnapshot = await db
      .collection('esims')
      .where('resellerId', '==', resellerId)
      .get();

    // Get active eSIMs
    const activeEsims = esimSnapshot.docs.filter(
      doc => doc.data().status === 'active'
    ).length;

    // Get total sales
    const transactionsSnapshot = await db
      .collection('transactions')
      .where('resellerId', '==', resellerId)
      .where('status', '==', 'completed')
      .get();

    let totalSales = 0;
    transactionsSnapshot.forEach(doc => {
      totalSales += doc.data().amount || 0;
    });

    res.json({
      totalCustomers: customersSnapshot.size,
      totalEsims: esimSnapshot.size,
      activeEsims,
      totalSales,
      currency: 'USD',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Get reseller dashboard error:', error);
    next(error);
  }
});

// Get reseller's customers
router.get('/customers', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const resellerId = req.user.role === 'reseller' ? req.user.uid : (req.query.resellerId as string);

    if (!resellerId) {
      return res.status(400).json({ error: 'Reseller ID required' });
    }

    const snapshot = await db
      .collection('reseller_customers')
      .where('resellerId', '==', resellerId)
      .orderBy('createdAt', 'desc')
      .get();

    const customers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(customers);
  } catch (error) {
    logger.error('Get customers error:', error);
    next(error);
  }
});

// Get customer details
router.get('/customers/:customerId', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const customerDoc = await db.collection('reseller_customers').doc(req.params.customerId).get();

    if (!customerDoc.exists) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const customer = customerDoc.data();

    // Check access permissions
    if (req.user.role === 'reseller' && customer.resellerId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get customer's eSIMs
    const esimSnapshot = await db
      .collection('esims')
      .where('userId', '==', customer.userId)
      .get();

    const esims = esimSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({
      customer: { id: req.params.customerId, ...customer },
      esims,
    });
  } catch (error) {
    logger.error('Get customer details error:', error);
    next(error);
  }
});

// Add customer to reseller
router.post('/customers', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const { userId, customerName, email, phone, country } = req.body;

    const customerData = {
      resellerId: req.user.role === 'reseller' ? req.user.uid : (req.body.resellerId || req.user.uid),
      userId,
      customerName,
      email,
      phone,
      country,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection('reseller_customers').add(customerData);

    logger.info(`Customer added: ${customerName}`);

    res.status(201).json({
      message: 'Customer added successfully',
      id: docRef.id,
      customer: customerData,
    });
  } catch (error) {
    logger.error('Add customer error:', error);
    next(error);
  }
});

// Get reseller's eSIMs
router.get('/esims', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const resellerId = req.user.role === 'reseller' ? req.user.uid : (req.query.resellerId as string);

    if (!resellerId) {
      return res.status(400).json({ error: 'Reseller ID required' });
    }

    const snapshot = await db
      .collection('esims')
      .where('resellerId', '==', resellerId)
      .orderBy('createdAt', 'desc')
      .get();

    const esims = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(esims);
  } catch (error) {
    logger.error('Get reseller eSIMs error:', error);
    next(error);
  }
});

// Monitor customer usage
router.get('/customers/:customerId/usage', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const customerDoc = await db.collection('reseller_customers').doc(req.params.customerId).get();

    if (!customerDoc.exists) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const customer = customerDoc.data();

    // Check access permissions
    if (req.user.role === 'reseller' && customer.resellerId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get customer's eSIMs with usage data
    const esimSnapshot = await db
      .collection('esims')
      .where('userId', '==', customer.userId)
      .get();

    const esims = esimSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        esimId: data.esimId,
        status: data.status,
        dataUsage: data.dataUsage,
        dataLimit: data.dataLimit,
        usagePercentage: (data.dataUsage / data.dataLimit) * 100,
        lastUsageUpdate: data.lastUsageUpdate,
      };
    });

    res.json({
      customerId: req.params.customerId,
      customerName: customer.customerName,
      esims,
      totalDataUsage: esims.reduce((sum, e) => sum + e.dataUsage, 0),
      totalDataLimit: esims.reduce((sum, e) => sum + e.dataLimit, 0),
    });
  } catch (error) {
    logger.error('Get usage error:', error);
    next(error);
  }
});

// Get reseller's sales report
router.get('/sales-report', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const resellerId = req.user.role === 'reseller' ? req.user.uid : (req.query.resellerId as string);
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

    const snapshot = await db
      .collection('transactions')
      .where('resellerId', '==', resellerId)
      .where('createdAt', '>=', startDate.toISOString())
      .get();

    let totalSales = 0;
    const salesByType: Record<string, number> = {};
    const salesByDay: Record<string, number> = {};

    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.status === 'completed') {
        totalSales += data.amount || 0;
        salesByType[data.type] = (salesByType[data.type] || 0) + 1;

        const date = new Date(data.createdAt).toISOString().split('T')[0];
        salesByDay[date] = (salesByDay[date] || 0) + (data.amount || 0);
      }
    });

    res.json({
      resellerId,
      period,
      startDate: startDate.toISOString(),
      endDate: new Date().toISOString(),
      totalTransactions: snapshot.size,
      totalSales,
      currency: 'USD',
      salesByType,
      salesByDay,
    });
  } catch (error) {
    logger.error('Get sales report error:', error);
    next(error);
  }
});

// Get reseller commission
router.get('/commission', requireRole(['reseller', 'admin']), async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const resellerDoc = await db.collection('users').doc(req.user.uid).get();

    if (!resellerDoc.exists) {
      return res.status(404).json({ error: 'Reseller not found' });
    }

    const reseller = resellerDoc.data();

    res.json({
      resellerId: req.user.uid,
      commissionRate: reseller.commissionRate || 10, // percentage
      totalEarnings: reseller.totalEarnings || 0,
      pendingCommission: reseller.pendingCommission || 0,
      currency: 'USD',
    });
  } catch (error) {
    logger.error('Get commission error:', error);
    next(error);
  }
});

export default router;
