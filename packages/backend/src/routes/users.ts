import { Router } from 'express';
import { db } from '../index';
import { AuthRequest, requireRole } from '../middleware/auth';
import logger from '../utils/logger';

const router = Router();

// Get current user profile
router.get('/profile', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const userDoc = await db.collection('users').doc(req.user.uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userData } = userDoc.data();
    res.json(userData);
  } catch (error) {
    logger.error('Get profile error:', error);
    next(error);
  }
});

// Update user profile
router.put('/profile', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const { firstName, lastName, phoneNumber, country, address } = req.body;

    await db.collection('users').doc(req.user.uid).update({
      firstName,
      lastName,
      phoneNumber,
      country,
      address,
      updatedAt: new Date().toISOString(),
    });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    logger.error('Update profile error:', error);
    next(error);
  }
});

// Get all users (admin only)
router.get('/', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const snapshot = await db.collection('users').get();
    const users = snapshot.docs.map(doc => {
      const { password, ...userData } = doc.data();
      return userData;
    });

    res.json(users);
  } catch (error) {
    logger.error('Get users error:', error);
    next(error);
  }
});

// Get user by ID (admin only)
router.get('/:userId', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const userDoc = await db.collection('users').doc(req.params.userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userData } = userDoc.data();
    res.json(userData);
  } catch (error) {
    logger.error('Get user error:', error);
    next(error);
  }
});

// Update user status (admin only)
router.patch('/:userId/status', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const { isActive } = req.body;

    await db.collection('users').doc(req.params.userId).update({
      isActive,
      updatedAt: new Date().toISOString(),
    });

    logger.info(`User status updated: ${req.params.userId}`);
    res.json({ message: 'User status updated' });
  } catch (error) {
    logger.error('Update user status error:', error);
    next(error);
  }
});

// Update user role (admin only)
router.patch('/:userId/role', requireRole(['admin']), async (req: AuthRequest, res, next) => {
  try {
    const { role } = req.body;

    if (!['admin', 'reseller', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    await db.collection('users').doc(req.params.userId).update({
      role,
      updatedAt: new Date().toISOString(),
    });

    logger.info(`User role updated: ${req.params.userId} to ${role}`);
    res.json({ message: 'User role updated' });
  } catch (error) {
    logger.error('Update user role error:', error);
    next(error);
  }
});

export default router;
