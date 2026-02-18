const pool = require('../config/database');

// Get inventory status
async function getInventory(req, res) {
  try {
    const { low_stock_threshold = 10 } = req.query;

    const result = await pool.query(`
      SELECT
        p.*,
        CASE WHEN p.quantity < $1 THEN true ELSE false END as low_stock
      FROM products p
      ORDER BY
        CASE WHEN p.quantity < $1 THEN 0 ELSE 1 END,
        p.quantity ASC,
        p.name ASC
    `, [parseInt(low_stock_threshold)]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
}

// Get low stock products only
async function getLowStockProducts(req, res) {
  try {
    const { threshold = 10 } = req.query;

    const result = await pool.query(`
      SELECT * FROM products
      WHERE quantity < $1
      ORDER BY quantity ASC
    `, [parseInt(threshold)]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch low stock products' });
  }
}

// Get expiring products
async function getExpiringProducts(req, res) {
  try {
    const { days = 30 } = req.query;

    const result = await pool.query(`
      SELECT * FROM products
      WHERE expiry_date IS NOT NULL
      AND expiry_date <= CURRENT_DATE + INTERVAL '$1 days'
      ORDER BY expiry_date ASC
    `, [days]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch expiring products' });
  }
}

// Manual stock update
async function updateStock(req, res) {
  try {
    const { id } = req.params;
    const { quantity, reason } = req.body;

    const result = await pool.query(`
      UPDATE products
      SET quantity = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, [quantity, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update stock' });
  }
}

module.exports = {
  getInventory,
  getLowStockProducts,
  getExpiringProducts,
  updateStock,
};
