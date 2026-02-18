-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  barcode VARCHAR(50) UNIQUE,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100),
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(20) DEFAULT 'piece',
  expiry_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(20) UNIQUE NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) DEFAULT 0,
  final_total DECIMAL(10,2) NOT NULL,
  employee_id INT,
  payment_method VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES orders(id),
  product_id INT REFERENCES products(id),
  quantity INT NOT NULL,
  price_at_sale DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_products_updated_at ON products;

CREATE TRIGGER update_products_updated_at BEFORE UPDATE
  ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default categories
INSERT INTO categories (name) VALUES
  ('Vegetables'),
  ('Fruits'),
  ('Dairy'),
  ('Meat'),
  ('Snacks'),
  ('Beverages'),
  ('Bakery'),
  ('Other')
ON CONFLICT (name) DO NOTHING;

-- Insert sample products
INSERT INTO products (barcode, name, category, price, quantity, unit) VALUES
  ('001', 'Apple', 'Fruits', 1.50, 50, 'piece'),
  ('002', 'Banana', 'Fruits', 0.80, 30, 'piece'),
  ('003', 'Milk 1L', 'Dairy', 2.50, 20, 'piece'),
  ('004', 'Bread', 'Bakery', 2.00, 15, 'piece'),
  ('005', 'Carrot', 'Vegetables', 1.20, 40, 'piece'),
  ('006', 'Potato', 'Vegetables', 1.00, 60, 'piece'),
  ('007', 'Chicken Breast', 'Meat', 8.50, 10, 'kg'),
  ('008', 'Eggs (12)', 'Meat', 3.00, 25, 'piece'),
  ('009', 'Orange Juice 1L', 'Beverages', 3.50, 18, 'piece'),
  ('010', 'Crisps', 'Snacks', 1.80, 35, 'piece')
ON CONFLICT (barcode) DO NOTHING;
