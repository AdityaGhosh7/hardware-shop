import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, PORT = 4000 } = process.env;

const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

// ─── Health check ──────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', razorpayConfigured: RAZORPAY_KEY_ID !== 'rzp_test_REPLACE_ME' });
});

// ─── Create Razorpay Order ─────────────────────────────────────
// POST /api/orders
// Body: { amount: number (in INR), receipt?: string, notes?: object }
app.post('/api/orders', async (req, res) => {
  try {
    const { amount, receipt, notes } = req.body;

    if (!amount || amount < 1) {
      return res.status(400).json({ error: 'Amount must be at least ₹1' });
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency: 'INR',
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: notes || {},
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Order creation failed:', err);
    res.status(500).json({ error: err.error?.description || 'Order creation failed' });
  }
});

// ─── Create Razorpay Order (UPI Intent) ────────────────────────
// POST /api/orders/upi
// Body: { amount: number (in INR), vpa: string, receipt?: string }
app.post('/api/orders/upi', async (req, res) => {
  try {
    const { amount, vpa, receipt } = req.body;

    if (!amount || amount < 1) {
      return res.status(400).json({ error: 'Amount must be at least ₹1' });
    }

    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: receipt || `rcpt_upi_${Date.now()}`,
      notes: { method: 'upi', vpa: vpa || '' },
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('UPI order creation failed:', err);
    res.status(500).json({ error: err.error?.description || 'UPI order creation failed' });
  }
});

// ─── Verify Payment Signature ──────────────────────────────────
// POST /api/verify
// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
app.post('/api/verify', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ verified: false, error: 'Missing payment fields' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const verified = expectedSignature === razorpay_signature;

    if (verified) {
      // In production: update your database, mark order as paid, send email etc.
      res.json({
        verified: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
      });
    } else {
      res.status(400).json({ verified: false, error: 'Signature mismatch' });
    }
  } catch (err) {
    console.error('Verification failed:', err);
    res.status(500).json({ verified: false, error: 'Verification failed' });
  }
});

// ─── Fetch Payment Details ─────────────────────────────────────
// GET /api/payments/:paymentId
app.get('/api/payments/:paymentId', async (req, res) => {
  try {
    const payment = await razorpay.payments.fetch(req.params.paymentId);
    res.json({
      id: payment.id,
      amount: payment.amount / 100,
      currency: payment.currency,
      status: payment.status,
      method: payment.method,
      vpa: payment.vpa,
      email: payment.email,
      contact: payment.contact,
    });
  } catch (err) {
    console.error('Payment fetch failed:', err);
    res.status(500).json({ error: 'Payment fetch failed' });
  }
});

app.listen(PORT, () => {
  console.log(`\n  🔧 Mistri Ji Payment Server running on http://localhost:${PORT}`);
  console.log(`  📋 Health check: http://localhost:${PORT}/api/health`);
  if (RAZORPAY_KEY_ID === 'rzp_test_REPLACE_ME') {
    console.log('\n  ⚠️  Razorpay keys not configured!');
    console.log('  → Edit server/.env with your keys from https://dashboard.razorpay.com/app/keys\n');
  } else {
    console.log(`  ✅ Razorpay configured (${RAZORPAY_KEY_ID.slice(0, 12)}...)\n`);
  }
});
