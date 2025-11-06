const pool = require('../config/db');

async function createOrder(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const userId = req.user && req.user.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    // Get cart items
    const cartRes = await pool.query('SELECT c.product_id, c.quantity, p.price FROM carts c JOIN products p ON p.id = c.product_id WHERE c.user_id = $1', [userId]);
    const items = cartRes.rows;
    if (items.length === 0) return res.status(400).json({ error: 'Cart empty' });

    // calculate total
    const total = items.reduce((s, it) => s + parseFloat(it.price) * parseInt(it.quantity), 0);

    // create order
    const orderRes = await pool.query('INSERT INTO orders (user_id, total, status) VALUES ($1,$2,$3) RETURNING id, created_at', [userId, total, 'pending']);
    const orderId = orderRes.rows[0].id;

    // create order_items
    for (const it of items) {
      await pool.query('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1,$2,$3,$4)', [orderId, it.product_id, it.quantity, it.price]);
    }

    // clear cart
    await pool.query('DELETE FROM carts WHERE user_id = $1', [userId]);

    // log
    await pool.query('INSERT INTO logs (user_id, action, metadata) VALUES ($1,$2,$3)', [userId, 'create_order', { order_id: orderId, total }]);

    res.json({ success: true, order: { id: orderId, total } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function listOrders(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const { startDate, endDate } = req.query || {};
  const userId = req.user && req.user.id;
  const isAdmin = req.user && req.user.role === 'admin';

  try {
    const params = [];
    let where = '';
    if (!isAdmin) {
      params.push(userId);
      where += ` WHERE o.user_id = $${params.length}`;
    }
    if (startDate) {
      params.push(startDate);
      where += (where ? ' AND ' : ' WHERE ') + `o.created_at >= $${params.length}`;
    }
    if (endDate) {
      params.push(endDate);
      where += (where ? ' AND ' : ' WHERE ') + `o.created_at <= $${params.length}`;
    }

    const query = `SELECT o.*, json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price)) AS items FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id ${where} GROUP BY o.id ORDER BY o.created_at DESC`;
    const result = await pool.query(query, params);
    res.json({ orders: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getLogs(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const { startDate, endDate } = req.query || {};
  const userId = req.user && req.user.id;
  const isAdmin = req.user && req.user.role === 'admin';

  try {
    const params = [];
    let where = '';
    if (!isAdmin) {
      params.push(userId);
      where += ` WHERE user_id = $${params.length}`;
    }
    if (startDate) {
      params.push(startDate);
      where += (where ? ' AND ' : ' WHERE ') + `created_at >= $${params.length}`;
    }
    if (endDate) {
      params.push(endDate);
      where += (where ? ' AND ' : ' WHERE ') + `created_at <= $${params.length}`;
    }

    const q = `SELECT * FROM logs ${where} ORDER BY created_at DESC`;
    const result = await pool.query(q, params);
    res.json({ logs: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createOrder, listOrders, getLogs };
