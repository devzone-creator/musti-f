const pool = require('../config/db');
const Stripe = require('stripe');
require('dotenv').config();
const stripe = process.env.STRIPE_SECRET_KEY ? Stripe(process.env.STRIPE_SECRET_KEY) : null;

async function chargeOrder(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  if (!stripe) return res.status(500).json({ error: 'Stripe not configured' });

  const userId = req.user && req.user.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { orderId, payment_method } = req.body || {};
  if (!orderId) return res.status(400).json({ error: 'orderId required' });

  try {
    const orderRes = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
    if (orderRes.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    const order = orderRes.rows[0];
    if (order.user_id !== userId && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const amountCents = Math.round(parseFloat(order.total || 0) * 100);

    // Create and confirm a PaymentIntent using provided payment_method (can be 'pm_card_visa' in tests)
    const pi = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      payment_method: payment_method,
      confirm: true,
      metadata: { order_id: orderId, user_id: userId }
    });

    // Record payment in DB
    await pool.query('INSERT INTO payments (order_id, stripe_payment_id, amount, status, metadata) VALUES ($1,$2,$3,$4,$5)', [orderId, pi.id, (amountCents/100).toFixed(2), pi.status, pi]);

    // Update order status if succeeded
    if (pi.status === 'succeeded' || pi.status === 'paid') {
      await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', orderId]);
    }

    res.json({ success: true, payment: pi });
  } catch (err) {
    console.error('Stripe charge error', err);
    // Try to persist failed payment attempt
    try {
      if (err && err.payment_intent && err.payment_intent.id) {
        await pool.query('INSERT INTO payments (order_id, stripe_payment_id, amount, status, metadata) VALUES ($1,$2,$3,$4,$5)', [orderId, err.payment_intent.id, null, 'failed', err]);
      }
    } catch (e) {
      console.error('Failed to record failed payment', e);
    }
    res.status(500).json({ error: 'Payment failed', details: err.message || err });
  }
}

async function getPayment(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const orderId = req.params.orderId;
  if (!orderId) return res.status(400).json({ error: 'orderId required' });
  const userId = req.user && req.user.id;

  try {
    const q = 'SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1';
    const result = await pool.query(q, [orderId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No payment found for that order' });
    const payment = result.rows[0];
    // only admin or owner can view
    const orderRes = await pool.query('SELECT user_id FROM orders WHERE id = $1', [orderId]);
    if (orderRes.rows.length > 0 && orderRes.rows[0].user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json({ payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { chargeOrder, getPayment };
