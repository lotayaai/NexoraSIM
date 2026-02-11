import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { db } from '../index';
import { AuthRequest } from '../middleware/auth';
import logger from '../utils/logger';

const router = Router();

// Get wallet balance
router.get('/balance', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const walletDoc = await db.collection('wallets').doc(req.user.uid).get();
    if (!walletDoc.exists) {
      // Initialize wallet if not exists
      const walletData = {
        userId: req.user.uid,
        balance: 0,
        currency: 'USD',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await db.collection('wallets').doc(req.user.uid).set(walletData);
      return res.json(walletData);
    }

    res.json(walletDoc.data());
  } catch (error) {
    logger.error('Get wallet balance error:', error);
    next(error);
  }
});

// Get transaction history
router.get('/transactions', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const snapshot = await db
      .collection('transactions')
      .where('userId', '==', req.user.uid)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    const transactions = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(transactions);
  } catch (error) {
    logger.error('Get transactions error:', error);
    next(error);
  }
});

// Initiate wallet top-up
router.post('/topup', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const { amount, currency, paymentMethod } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const transactionId = uuidv4();

    // Create transaction record
    const transactionData = {
      transactionId,
      userId: req.user.uid,
      type: 'topup',
      amount,
      currency,
      paymentMethod,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.collection('transactions').doc(transactionId).set(transactionData);

    // Call payment API (sandbox/test mode)
    const paymentResult = await processPayment({
      amount,
      currency,
      paymentMethod,
      transactionId,
      userId: req.user.uid,
      email: req.user.email,
    });

    if (paymentResult.success) {
      // Update transaction status
      await db.collection('transactions').doc(transactionId).update({
        status: 'completed',
        paymentId: paymentResult.paymentId,
        updatedAt: new Date().toISOString(),
      });

      // Update wallet balance
      const walletDoc = await db.collection('wallets').doc(req.user.uid).get();
      const currentBalance = walletDoc.exists ? walletDoc.data()?.balance || 0 : 0;

      await db.collection('wallets').doc(req.user.uid).update({
        balance: currentBalance + amount,
        updatedAt: new Date().toISOString(),
        currency,
      });

      // Send email notification
      await sendEmailNotification(req.user.email, 'topup_success', {
        amount,
        currency,
        transactionId,
      });

      logger.info(`Wallet top-up completed: ${transactionId}`);

      res.json({
        message: 'Top-up successful',
        transactionId,
        paymentId: paymentResult.paymentId,
        status: 'completed',
      });
    } else {
      await db.collection('transactions').doc(transactionId).update({
        status: 'failed',
        error: paymentResult.error,
        updatedAt: new Date().toISOString(),
      });

      res.status(400).json({
        error: 'Payment failed',
        message: paymentResult.error,
        transactionId,
      });
    }
  } catch (error) {
    logger.error('Top-up error:', error);
    next(error);
  }
});

// Process refund
router.post('/refund/:transactionId', async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

    const { reason } = req.body;
    const transactionDoc = await db.collection('transactions').doc(req.params.transactionId).get();

    if (!transactionDoc.exists) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const transaction = transactionDoc.data();

    if (transaction.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (transaction.status !== 'completed') {
      return res.status(400).json({ error: 'Only completed transactions can be refunded' });
    }

    const refundId = uuidv4();
    const refundResult = await processRefund({
      transactionId: req.params.transactionId,
      amount: transaction.amount,
      currency: transaction.currency,
      paymentId: transaction.paymentId,
      reason,
    });

    if (refundResult.success) {
      // Update transaction status
      await db.collection('transactions').doc(req.params.transactionId).update({
        status: 'refunded',
        refundId,
        refundedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Update wallet balance
      const walletDoc = await db.collection('wallets').doc(req.user.uid).get();
      const currentBalance = walletDoc.data()?.balance || 0;

      await db.collection('wallets').doc(req.user.uid).update({
        balance: currentBalance - transaction.amount,
        updatedAt: new Date().toISOString(),
      });

      // Send email notification
      await sendEmailNotification(req.user.email, 'refund_processed', {
        amount: transaction.amount,
        currency: transaction.currency,
        transactionId: req.params.transactionId,
      });

      logger.info(`Refund processed: ${refundId}`);

      res.json({
        message: 'Refund processed successfully',
        refundId,
      });
    } else {
      res.status(400).json({
        error: 'Refund failed',
        message: refundResult.error,
      });
    }
  } catch (error) {
    logger.error('Refund error:', error);
    next(error);
  }
});

// Helper functions
async function processPayment(paymentData: any) {
  try {
    // Simulate payment processing with sandbox API
    // In production, integrate with Stripe, PayPal, or similar service
    
    // For demonstration, always succeed for amounts <= 10000
    if (paymentData.amount <= 10000) {
      return {
        success: true,
        paymentId: `pay_${uuidv4()}`,
      };
    } else {
      return {
        success: false,
        error: 'Amount exceeds limit',
      };
    }
  } catch (error) {
    logger.error('Payment processing error:', error);
    return {
      success: false,
      error: 'Payment processing failed',
    };
  }
}

async function processRefund(refundData: any) {
  try {
    // Simulate refund processing
    return {
      success: true,
      refundId: `ref_${uuidv4()}`,
    };
  } catch (error) {
    logger.error('Refund processing error:', error);
    return {
      success: false,
      error: 'Refund processing failed',
    };
  }
}

async function sendEmailNotification(email: string | undefined, templateName: string, data: any) {
  try {
    if (!email) return;

    // In production, use nodemailer or email service
    const templates: Record<string, string> = {
      topup_success: `Your wallet has been successfully topped up with ${data.amount} ${data.currency}. Transaction ID: ${data.transactionId}`,
      refund_processed: `Refund of ${data.amount} ${data.currency} has been processed. Transaction ID: ${data.transactionId}`,
    };

    logger.info(`Email notification sent to ${email}: ${templates[templateName] || 'Unknown template'}`);
  } catch (error) {
    logger.error('Email notification error:', error);
  }
}

export default router;
