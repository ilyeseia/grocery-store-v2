const pool = require('../config/database');

// Generate order number
function generateOrderNumber() {
  const date = new Date();
  const prefix = `ORD-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${random}`;
}

// Get all orders
async function getOrders(req, res) {
  try {
    const { start_date, end_date } = req.query;

    let query = `
      SELECT o.*, count(oi.id) as items_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
    `;
    const params = [];

    if (start_date && end_date) {
      query += ' WHERE o.created_at BETWEEN $1 AND $2';
      params.push(start_date, end_date);
    }

    query += ' GROUP BY o.id ORDER BY o.created_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
}

// Get single order with items
async function getOrder(req, res) {
  try {
    const { id } = req.params;

    // Get order details
    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get order items
    const itemsResult = await pool.query(
      `SELECT oi.*, p.name, p.barcode
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [id]
    );

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
}

// Create order (complete sale)
async function createOrder(req, res) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { items, discount = 0, employee_id, payment_method } = req.body;

    if (!items || items.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Items are required' });
    }

    // Calculate total
    let total = 0;
    for (const item of items) {
      total += item.quantity * item.price;
    }

    const finalTotal = total - discount;

    // Create order
    const orderNumber = generateOrderNumber();
    const orderResult = await client.query(
      `INSERT INTO orders (order_number, total, discount, final_total, employee_id, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [orderNumber, total, discount, finalTotal, employee_id, payment_method]
    );

    const orderId = orderResult.rows[0].id;

    // Create order items and update inventory
    for (const item of items) {
      // Insert order item
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price_at_sale, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, item.product_id, item.quantity, item.price, item.quantity * item.price]
      );

      // Update product quantity (inventory)
      await client.query(
        `UPDATE products
         SET quantity = quantity - $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    await client.query('COMMIT');

    // Fetch complete order
    const completeOrder = await getOrder({ params: { id: orderId } }, { json: (data) => data });

    res.status(201).json(completeOrder);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    client.release();
  }
}

module.exports = {
  getOrders,
  getOrder,
  createOrder,
};
