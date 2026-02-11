import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../index';
import { AuthRequest, requireRole } from '../middleware/auth';
import logger from '../utils/logger';

const router = Router();

// Get all eSIM profiles for user
router.get('/my-esims', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const snapshot = await db
      .collection('esims')
      .where('userId', '==', req.user.uid)
      .get();

    const esims = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(esims);
  } catch (error) {
    logger.error('Get eSIMs error:', error);
    next(error);
  }
});

// Get all eSIM profiles (admin/reseller)
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const isAdminOrReseller = ['admin', 'reseller'].includes(req.user.role);
    if (!isAdminOrReseller) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const query = req.user.role === 'admin'
      ? db.collection('esims')
      : db.collection('esims').where('resellerId', '==', req.user.uid);

    const snapshot = await query.get();
    const esims = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(esims);
  } catch (error) {
    logger.error('Get eSIMs error:', error);
    next(error);
  }
});

// Create new eSIM profile
router.post('/', requireRole(['admin', 'reseller']), async (req: AuthRequest, res, next) => {
  try {
    const { userId, planId, deviceType } = req.body;

    // Validate device compatibility
    const compatibleDevices = ['iPhone', 'Android', 'Pixel', 'Huawei'];
    if (!compatibleDevices.includes(deviceType)) {
      return res.status(400).json({ error: 'Unsupported device type' });
    }

    const esimId = uuidv4();
    const qrCode = generateQRCode(esimId);

    const esimData = {
      esimId,
      userId,
      resellerId: req.user.role === 'reseller' ? req.user.uid : null,
      planId,
      deviceType,
      qrCode,
      status: 'active',
      createdAt: new Date().toISOString(),
      activatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      dataUsage: 0,
      dataLimit: 10, // GB
      lastUsageUpdate: new Date().toISOString(),
    };

    await db.collection('esims').doc(esimId).set(esimData);

    // Log audit trail
    await logAuditTrail(req.user.uid, 'CREATE_ESIM', {
      esimId,
      userId,
    });

    logger.info(`eSIM created: ${esimId}`);

    res.status(201).json({
      message: 'eSIM profile created successfully',
      esim: esimData,
    });
  } catch (error) {
    logger.error('Create eSIM error:', error);
    next(error);
  }
});

// Get eSIM details
router.get('/:esimId', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const esimDoc = await db.collection('esims').doc(req.params.esimId).get();
    if (!esimDoc.exists) {
      return res.status(404).json({ error: 'eSIM not found' });
    }

    const esim = { id: esimDoc.id, ...esimDoc.data() };

    // Check access permissions
    if (req.user.role === 'user' && esim.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.user.role === 'reseller' && esim.resellerId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(esim);
  } catch (error) {
    logger.error('Get eSIM error:', error);
    next(error);
  }
});

// Update eSIM plan
router.patch('/:esimId/plan', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const { planId } = req.body;
    const esimDoc = await db.collection('esims').doc(req.params.esimId).get();

    if (!esimDoc.exists) {
      return res.status(404).json({ error: 'eSIM not found' });
    }

    const esim = esimDoc.data();
    if (esim.userId !== req.user.uid && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await db.collection('esims').doc(req.params.esimId).update({
      planId,
      updatedAt: new Date().toISOString(),
    });

    await logAuditTrail(req.user.uid, 'UPDATE_ESIM_PLAN', {
      esimId: req.params.esimId,
      planId,
    });

    res.json({ message: 'eSIM plan updated' });
  } catch (error) {
    logger.error('Update eSIM plan error:', error);
    next(error);
  }
});

// Get eSIM QR code
router.get('/:esimId/qr-code', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const esimDoc = await db.collection('esims').doc(req.params.esimId).get();
    if (!esimDoc.exists) {
      return res.status(404).json({ error: 'eSIM not found' });
    }

    const esim = esimDoc.data();
    if (esim.userId !== req.user.uid && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      esimId: req.params.esimId,
      qrCode: esim.qrCode,
    });
  } catch (error) {
    logger.error('Get QR code error:', error);
    next(error);
  }
});

// Regenerate QR code (admin only)
router.post('/:esimId/regenerate-qr', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const esimDoc = await db.collection('esims').doc(req.params.esimId).get();
    if (!esimDoc.exists) {
      return res.status(404).json({ error: 'eSIM not found' });
    }

    const qrCode = generateQRCode(req.params.esimId);
    await db.collection('esims').doc(req.params.esimId).update({
      qrCode,
      updatedAt: new Date().toISOString(),
    });

    await logAuditTrail(req.user!.uid, 'REGENERATE_QR_CODE', {
      esimId: req.params.esimId,
    });

    res.json({
      message: 'QR code regenerated',
      qrCode,
    });
  } catch (error) {
    logger.error('Regenerate QR code error:', error);
    next(error);
  }
});

// Deactivate eSIM
router.post('/:esimId/deactivate', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const esimDoc = await db.collection('esims').doc(req.params.esimId).get();
    if (!esimDoc.exists) {
      return res.status(404).json({ error: 'eSIM not found' });
    }

    const esim = esimDoc.data();
    if (esim.userId !== req.user.uid && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await db.collection('esims').doc(req.params.esimId).update({
      status: 'inactive',
      deactivatedAt: new Date().toISOString(),
    });

    await logAuditTrail(req.user.uid, 'DEACTIVATE_ESIM', {
      esimId: req.params.esimId,
    });

    res.json({ message: 'eSIM deactivated successfully' });
  } catch (error) {
    logger.error('Deactivate eSIM error:', error);
    next(error);
  }
});

// Helper functions
function generateQRCode(esimId: string): string {
  // In production, use a library like 'qrcode' to generate actual QR codes
  // For now, return a mock QR code string
  return `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6ZAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAADdgAAA3YBfdqDSQAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAA==`;
}

async function logAuditTrail(userId: string, action: string, details: any) {
  try {
    await db.collection('audit_logs').add({
      userId,
      action,
      details,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Audit log error:', error);
  }
}

export default router;
