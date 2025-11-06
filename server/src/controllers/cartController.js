const pool = require('../config/db');

async function addToCart(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const userId = req.user && req.user.id;
  const { product_id, quantity } = req.body || {};
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  if (!product_id) return res.status(400).json({ error: 'product_id required' });

  try {
    // If item exists, update quantity
    const existing = await pool.query('SELECT id, quantity FROM carts WHERE user_id=$1 AND product_id=$2', [userId, product_id]);
    if (existing.rows.length > 0) {
      const newQ = existing.rows[0].quantity + (quantity ? parseInt(quantity) : 1);
      await pool.query('UPDATE carts SET quantity=$1 WHERE id=$2', [newQ, existing.rows[0].id]);
    } else {
      await pool.query('INSERT INTO carts (user_id, product_id, quantity) VALUES ($1,$2,$3)', [userId, product_id, quantity || 1]);
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getCart(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const userId = req.user && req.user.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const result = await pool.query(
      `SELECT c.id, c.product_id, c.quantity, p.title, p.price, p.image
       FROM carts c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`, [userId]
    );
    res.json({ items: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function removeFromCart(req, res) {
  if (!pool) return res.status(500).json({ error: 'Database not configured' });
  const userId = req.user && req.user.id;
  const { id } = req.params;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  try {
    await pool.query('DELETE FROM carts WHERE id = $1 AND user_id = $2', [id, userId]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { addToCart, getCart, removeFromCart };
