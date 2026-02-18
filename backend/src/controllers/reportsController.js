const pool = require('../config/database');

// Get daily sales report
async function getDailyReport(req, res) {
  try {
    const { date } = req.query;
    const reportDate = date || new Date().toISOString().split('T')[0];

    // Sales summary
    const salesResult = await pool.query(`
      SELECT
        COUNT(*) as order_count,
        COALESCE(SUM(final_total), 0) as total_sales,
        COALESCE(SUM(total), 0) as gross_sales,
        COALESCE(SUM(discount), 0) as total_discount
      FROM orders
      WHERE DATE(created_at) = $1
    `, [reportDate]);

    // Sales by category
    const categoryResult = await pool.query(`
      SELECT
        p.category,
        COUNT(oi.id) as items_sold,
        COALESCE(SUM(oi.quantity * oi.price_at_sale), 0) as sales
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      WHERE DATE(o.created_at) = $1
      GROUP BY p.category
      ORDER BY sales DESC
    `, [reportDate]);

    // Top selling products
    const productsResult = await pool.query(`
      SELECT
        p.name,
        p.barcode,
        SUM(oi.quantity) as quantity_sold,
        COALESCE(SUM(oi.quantity * oi.price_at_sale), 0) as total_sales
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      WHERE DATE(o.created_at) = $1
      GROUP BY p.id, p.name, p.barcode
      ORDER BY quantity_sold DESC
      LIMIT 10
    `, [reportDate]);

    // Hourly sales
    const hourlyResult = await pool.query(`
      SELECT
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as order_count,
        COALESCE(SUM(final_total), 0) as total_sales
      FROM orders
      WHERE DATE(created_at) = $1
      GROUP BY hour
      ORDER BY hour
    `, [reportDate]);

    res.json({
      date: reportDate,
      summary: salesResult.rows[0],
      by_category: categoryResult.rows,
      top_products: productsResult.rows,
      hourly_sales: hourlyResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch daily report' });
  }
}

// Get date range report
async function getRangeReport(req, res) {
  try {
    const { start_date, end_date } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({ error: 'start_date and end_date required' });
    }

    // Sales summary
    const summaryResult = await pool.query(`
      SELECT
        COUNT(*) as order_count,
        COALESCE(SUM(final_total), 0) as total_sales,
        COALESCE(AVG(final_total), 0) as avg_order_value
      FROM orders
      WHERE created_at BETWEEN $1 AND $2
    `, [start_date, end_date]);

    // Daily breakdown
    const dailyBreakdownResult = await pool.query(`
      SELECT
        DATE(created_at) as date,
        COUNT(*) as order_count,
        SUM(final_total) as total_sales
      FROM orders
      WHERE created_at BETWEEN $1 AND $2
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `, [start_date, end_date]);

    res.json({
      summary: summaryResult.rows[0],
      daily_breakdown: dailyBreakdownResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch range report' });
  }
}

module.exports = {
  getDailyReport,
  getRangeReport,
};
