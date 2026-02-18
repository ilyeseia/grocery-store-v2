# Backend API - Grocery Store

## Quick Start

```bash
# Install dependencies
npm install

# Start server
npm run dev

# Production
npm start
```

## API Endpoints

### 📦 Products
- `POST /api/products` - Create product
- `GET /api/products` - Get all products (supports `?search=` and `?category=`)
- `GET /api/products/:id` - Get single product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### 🛒 Orders
- `POST /api/orders` - Create order (complete sale with inventory update)
- `GET /api/orders` - Get all orders (supports `?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`)
- `GET /api/orders/:id` - Get single order with items
- `GET /api/orders/daily` - Get today's orders

### 📊 Inventory
- `GET /api/inventory` - Get all inventory with low_stock flag
- `GET /api/inventory/low-stock` - Get low stock products
- `GET /api/inventory/expiring` - Get expiring products
- `PUT /api/inventory/:id` - Manual stock update

### 🏷️ Categories
- `GET /api/categories` - Get all categories with product count
- `POST /api/categories` - Create category
- `DELETE /api/categories/:id` - Delete category

### 📈 Reports
- `GET /api/reports/daily` - Daily sales report (hourly, category, top products)
- `GET /api/reports/range` - Date range report

## Database Setup

```bash
# Create database
createdb grocery

# Run migrations (manually from src/database/create_tables.sql)
psql -U postgres -d grocery -f src/database/create_tables.sql
```

## Environment Variables

See `.env.example` for required environment variables.

## Tech Stack

- **Node.js** + **Express** - Web framework
- **PostgreSQL** - Database
- **pg** - PostgreSQL driver
- **helmet** - Security headers
- **cors** - CORS handling

## Features

- ✅ Full CRUD for products
- ✅ POS system with automatic inventory updates
- ✅ Transaction support (ACID compliant)
- ✅ Low stock notifications
- ✅ Expiry date tracking
- ✅ Daily and Date Range reports

---
*Backend API for Grocery Store Management*
