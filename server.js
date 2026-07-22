const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Stripe = require('stripe');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'campus_bites',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Ensure cart tables exist
(async () => {
  try {
    const conn = await pool.getConnection();
    await conn.query(`
      CREATE TABLE IF NOT EXISTS carts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        cart_id INT NOT NULL,
        menu_item_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
        FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    conn.release();
    console.log('Cart tables ensured');
  } catch (err) {
    console.error('Failed to ensure cart tables:', err);
  }
})();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Stripe
const stripeSecret = process.env.STRIPE_SECRET_KEY || '';
const stripe = stripeSecret ? Stripe(stripeSecret) : null;

// ==================== AUTH ROUTES ====================

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, username, password, full_name, phone } = req.body;

    // Validate input
    if (!email || !username || !password) {
      return res.status(400).json({ error: 'Email, username, and password required' });
    }

    const conn = await pool.getConnection();

    // Check if user exists
    const [existingUser] = await conn.query('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
    if (existingUser.length > 0) {
      conn.release();
      return res.status(400).json({ error: 'Email or username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await conn.query(
      'INSERT INTO users (email, username, password, full_name, phone) VALUES (?, ?, ?, ?, ?)',
      [email, username, hashedPassword, full_name || '', phone || '']
    );

    conn.release();

    res.status(201).json({
      message: 'User registered successfully',
      userId: result.insertId,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const conn = await pool.getConnection();

    const [users] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      conn.release();
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      conn.release();
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    conn.release();

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ==================== MIDDLEWARE ====================

// Verify JWT Token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Admin Only Middleware
const adminOnly = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: 'Authorization failed' });
  }
};

// ==================== USER ROUTES ====================

// Get User Profile
app.get('/api/users/:id', verifyToken, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [users] = await conn.query('SELECT id, email, username, full_name, phone, profile_picture, balance FROM users WHERE id = ?', [req.params.id]);
    conn.release();

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update User Profile
app.put('/api/users/:id', verifyToken, async (req, res) => {
  try {
    const { full_name, phone, address } = req.body;

    if (req.user.userId !== parseInt(req.params.id)) {
      return res.status(403).json({ error: 'Cannot update other users\' profile' });
    }

    const conn = await pool.getConnection();
    await conn.query('UPDATE users SET full_name = ?, phone = ?, address = ? WHERE id = ?', [
      full_name,
      phone,
      address,
      req.params.id,
    ]);
    conn.release();

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ==================== ADMIN ROUTES ====================

// Get All Users (Admin)
app.get('/api/admin/users', verifyToken, adminOnly, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [users] = await conn.query('SELECT id, email, username, full_name, phone, balance, role, created_at FROM users');
    conn.release();

    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Create Admin User
app.post('/api/admin/create-admin', verifyToken, adminOnly, async (req, res) => {
  try {
    const { user_id, department, permissions } = req.body;

    const conn = await pool.getConnection();

    // Check if user exists
    const [users] = await conn.query('SELECT id FROM users WHERE id = ?', [user_id]);
    if (users.length === 0) {
      conn.release();
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user role to admin
    await conn.query('UPDATE users SET role = ? WHERE id = ?', ['admin', user_id]);

    // Create admin record
    const [result] = await conn.query(
      'INSERT INTO admin (user_id, department, permissions) VALUES (?, ?, ?)',
      [user_id, department || '', JSON.stringify(permissions || [])]
    );

    conn.release();

    res.status(201).json({
      message: 'Admin created successfully',
      adminId: result.insertId,
    });
  } catch (err) {
    console.error('Create admin error:', err);
    res.status(500).json({ error: 'Failed to create admin' });
  }
});

// Delete User (Admin)
app.delete('/api/admin/users/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    await conn.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    conn.release();

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ==================== MENU ROUTES ====================

// Get All Menu Items (with search, filters, pagination)
app.get('/api/menu', async (req, res) => {
  try {
    const { q, category, min_price, max_price, sort, page = 1, limit = 20 } = req.query;

    const params = [];
    let sql = 'SELECT * FROM menu_items WHERE available = TRUE';

    if (q) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${q}%`, `%${q}%`);
    }

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (min_price) {
      const min = parseFloat(min_price);
      if (!isNaN(min)) {
        sql += ' AND price >= ?';
        params.push(min);
      }
    }

    if (max_price) {
      const max = parseFloat(max_price);
      if (!isNaN(max)) {
        sql += ' AND price <= ?';
        params.push(max);
      }
    }

    // Sorting
    if (sort === 'price_asc') sql += ' ORDER BY price ASC';
    else if (sort === 'price_desc') sql += ' ORDER BY price DESC';
    else if (sort === 'newest') sql += ' ORDER BY id DESC';
    else sql += ' ORDER BY id ASC';

    // Pagination (limit cap at 100)
    const lim = Math.min(parseInt(limit) || 20, 100);
    const pg = Math.max(parseInt(page) || 1, 1);
    const offset = (pg - 1) * lim;

    sql += ' LIMIT ? OFFSET ?';
    params.push(lim, offset);

    const conn = await pool.getConnection();
    const [items] = await conn.query(sql, params);
    conn.release();

    res.json(items);
  } catch (err) {
    console.error('Get menu error:', err);
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// Create Menu Item (Admin)
app.post('/api/menu', verifyToken, adminOnly, async (req, res) => {
  try {
    const { name, description, price, category, image_url } = req.body;

    const conn = await pool.getConnection();
    const [result] = await conn.query(
      'INSERT INTO menu_items (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description, price, category, image_url]
    );
    conn.release();

    res.status(201).json({
      message: 'Menu item created',
      itemId: result.insertId,
    });
  } catch (err) {
    console.error('Create menu item error:', err);
    res.status(500).json({ error: 'Failed to create menu item' });
  }
});

// Update Menu Item (Admin)
app.put('/api/menu/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    const menuId = req.params.id;
    const { name, description, price, category, image_url, available } = req.body;

    const conn = await pool.getConnection();
    await conn.query(
      'UPDATE menu_items SET name = ?, description = ?, price = ?, category = ?, image_url = ?, available = ? WHERE id = ?',
      [name, description, price, category, image_url, available === undefined ? true : !!available, menuId]
    );
    conn.release();

    res.json({ message: 'Menu item updated' });
  } catch (err) {
    console.error('Update menu item error:', err);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
});

// Delete Menu Item (Admin) - soft delete by marking unavailable
app.delete('/api/menu/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    const menuId = req.params.id;

    const conn = await pool.getConnection();
    await conn.query('UPDATE menu_items SET available = FALSE WHERE id = ?', [menuId]);
    conn.release();

    res.json({ message: 'Menu item removed' });
  } catch (err) {
    console.error('Delete menu item error:', err);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
});

// ==================== ORDER ROUTES ====================

// Create Order
app.post('/api/orders', verifyToken, async (req, res) => {
  try {
    const { items, total_price, delivery_address, notes } = req.body;

    const conn = await pool.getConnection();

    // Create order
    const [orderResult] = await conn.query(
      'INSERT INTO orders (user_id, total_price, delivery_address, notes) VALUES (?, ?, ?, ?)',
      [req.user.userId, total_price, delivery_address, notes || '']
    );

    const orderId = orderResult.insertId;

    // Add items to order
    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.menu_item_id, item.quantity, item.price]
      );
    }

    conn.release();

    res.status(201).json({
      message: 'Order created successfully',
      orderId,
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Create Payment Intent for an order
app.post('/api/payments/create-payment-intent', verifyToken, async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: 'Stripe not configured on server' });

    const { orderId, currency = 'usd' } = req.body;
    if (!orderId) return res.status(400).json({ error: 'orderId required' });

    const conn = await pool.getConnection();
    const [orders] = await conn.query('SELECT id, total_price, user_id FROM orders WHERE id = ?', [orderId]);
    if (orders.length === 0) {
      conn.release();
      return res.status(404).json({ error: 'Order not found' });
    }
    const order = orders[0];
    if (order.user_id !== req.user.userId) {
      conn.release();
      return res.status(403).json({ error: 'Order does not belong to user' });
    }

    const amount = Math.round(parseFloat(order.total_price) * 100); // cents

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      metadata: { orderId: String(orderId), userId: String(req.user.userId) },
    });

    conn.release();
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('Create payment intent error:', err);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Stripe Webhook endpoint
app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    if (!stripe) {
      console.warn('Received webhook but Stripe not configured');
      return res.status(200).send('no-op');
    }

    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
    let event;

    if (webhookSecret) {
      try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
      } catch (err) {
        console.error('Webhook signature verification failed.', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }
    } else {
      // No webhook secret configured — attempt to parse body
      try {
        event = JSON.parse(req.body.toString());
      } catch (err) {
        console.error('Failed to parse webhook body', err);
        return res.status(400).send('Invalid payload');
      }
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object;
        const orderId = pi.metadata?.orderId;
        if (orderId) {
          // Mark order as completed
          const conn = await pool.getConnection();
          await conn.query('UPDATE orders SET status = ? WHERE id = ?', ['completed', orderId]);
          conn.release();
          console.log(`Order ${orderId} marked completed via webhook`);
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        const pi = event.data.object;
        const orderId = pi.metadata?.orderId;
        if (orderId) {
          const conn = await pool.getConnection();
          await conn.query('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', orderId]);
          conn.release();
          console.log(`Order ${orderId} marked cancelled via webhook`);
        }
        break;
      }
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook handling error:', err);
    res.status(500).send('Server error');
  }
});

// ==================== CART ROUTES ====================

// Get current user's cart
app.get('/api/cart', verifyToken, async (req, res) => {
  try {
    const conn = await pool.getConnection();

    // Ensure cart exists
    let [carts] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [req.user.userId]);
    let cartId;
    if (carts.length === 0) {
      const [result] = await conn.query('INSERT INTO carts (user_id) VALUES (?)', [req.user.userId]);
      cartId = result.insertId;
    } else {
      cartId = carts[0].id;
    }

    const [items] = await conn.query(
      `SELECT ci.id, ci.menu_item_id, ci.quantity, ci.price, mi.name, mi.description, mi.image_url
       FROM cart_items ci
       JOIN menu_items mi ON mi.id = ci.menu_item_id
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    conn.release();

    res.json({ cartId, items });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// Add or update cart item
app.post('/api/cart/items', verifyToken, async (req, res) => {
  try {
    const { menu_item_id, quantity } = req.body;
    if (!menu_item_id || !quantity) return res.status(400).json({ error: 'menu_item_id and quantity required' });

    const conn = await pool.getConnection();

    // Ensure cart exists
    let [carts] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [req.user.userId]);
    let cartId;
    if (carts.length === 0) {
      const [result] = await conn.query('INSERT INTO carts (user_id) VALUES (?)', [req.user.userId]);
      cartId = result.insertId;
    } else {
      cartId = carts[0].id;
    }

    // Get current price from menu
    const [menu] = await conn.query('SELECT price FROM menu_items WHERE id = ?', [menu_item_id]);
    if (menu.length === 0) {
      conn.release();
      return res.status(404).json({ error: 'Menu item not found' });
    }
    const price = menu[0].price;

    // Check if item exists in cart
    const [existing] = await conn.query('SELECT id, quantity FROM cart_items WHERE cart_id = ? AND menu_item_id = ?', [cartId, menu_item_id]);
    if (existing.length > 0) {
      const newQty = existing[0].quantity + parseInt(quantity);
      await conn.query('UPDATE cart_items SET quantity = ?, price = ? WHERE id = ?', [newQty, price, existing[0].id]);
    } else {
      await conn.query('INSERT INTO cart_items (cart_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)', [cartId, menu_item_id, quantity, price]);
    }

    // Return updated cart
    const [items] = await conn.query(
      `SELECT ci.id, ci.menu_item_id, ci.quantity, ci.price, mi.name, mi.description, mi.image_url
       FROM cart_items ci
       JOIN menu_items mi ON mi.id = ci.menu_item_id
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    conn.release();
    res.status(200).json({ cartId, items });
  } catch (err) {
    console.error('Add cart item error:', err);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// Update cart item quantity
app.put('/api/cart/items/:id', verifyToken, async (req, res) => {
  try {
    const itemId = req.params.id;
    const { quantity } = req.body;
    if (quantity === undefined) return res.status(400).json({ error: 'quantity required' });

    const conn = await pool.getConnection();
    // Ensure item belongs to user's cart
    const [rows] = await conn.query(
      `SELECT ci.id FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       WHERE ci.id = ? AND c.user_id = ?`,
      [itemId, req.user.userId]
    );
    if (rows.length === 0) {
      conn.release();
      return res.status(404).json({ error: 'Cart item not found' });
    }

    await conn.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId]);

    // Return updated cart
    const [cart] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [req.user.userId]);
    const cartId = cart[0].id;
    const [items] = await conn.query(
      `SELECT ci.id, ci.menu_item_id, ci.quantity, ci.price, mi.name, mi.description, mi.image_url
       FROM cart_items ci
       JOIN menu_items mi ON mi.id = ci.menu_item_id
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    conn.release();
    res.json({ cartId, items });
  } catch (err) {
    console.error('Update cart item error:', err);
    res.status(500).json({ error: 'Failed to update cart item' });
  }
});

// Remove cart item
app.delete('/api/cart/items/:id', verifyToken, async (req, res) => {
  try {
    const itemId = req.params.id;
    const conn = await pool.getConnection();
    // Ensure item belongs to user's cart
    const [rows] = await conn.query(
      `SELECT ci.id FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       WHERE ci.id = ? AND c.user_id = ?`,
      [itemId, req.user.userId]
    );
    if (rows.length === 0) {
      conn.release();
      return res.status(404).json({ error: 'Cart item not found' });
    }

    await conn.query('DELETE FROM cart_items WHERE id = ?', [itemId]);
    const [cart] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [req.user.userId]);
    const cartId = cart[0].id;
    const [items] = await conn.query(
      `SELECT ci.id, ci.menu_item_id, ci.quantity, ci.price, mi.name, mi.description, mi.image_url
       FROM cart_items ci
       JOIN menu_items mi ON mi.id = ci.menu_item_id
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    conn.release();
    res.json({ cartId, items });
  } catch (err) {
    console.error('Delete cart item error:', err);
    res.status(500).json({ error: 'Failed to delete cart item' });
  }
});

// Clear cart
app.delete('/api/cart', verifyToken, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    await conn.query('DELETE ci FROM cart_items ci JOIN carts c ON c.id = ci.cart_id WHERE c.user_id = ?', [req.user.userId]);
    conn.release();
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error('Clear cart error:', err);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
});

// Checkout cart -> create order and clear cart
app.post('/api/cart/checkout', verifyToken, async (req, res) => {
  try {
    const { delivery_address, notes } = req.body;
    const conn = await pool.getConnection();

    // Get cart and items
    const [cartRows] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [req.user.userId]);
    if (cartRows.length === 0) {
      conn.release();
      return res.status(400).json({ error: 'Cart is empty' });
    }
    const cartId = cartRows[0].id;

    const [items] = await conn.query('SELECT menu_item_id, quantity, price FROM cart_items WHERE cart_id = ?', [cartId]);
    if (items.length === 0) {
      conn.release();
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total
    let total = 0;
    for (const it of items) total += parseFloat(it.price) * it.quantity;

    // Create order
    const [orderResult] = await conn.query(
      'INSERT INTO orders (user_id, total_price, delivery_address, notes) VALUES (?, ?, ?, ?)',
      [req.user.userId, total.toFixed(2), delivery_address || '', notes || '']
    );
    const orderId = orderResult.insertId;

    // Insert order items
    for (const it of items) {
      await conn.query('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)', [orderId, it.menu_item_id, it.quantity, it.price]);
    }

    // Clear cart items
    await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);

    conn.release();
    res.status(201).json({ message: 'Order created from cart', orderId });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// Get User Orders
app.get('/api/orders', verifyToken, async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [orders] = await conn.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [
      req.user.userId,
    ]);
    conn.release();
    res.json(orders);
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'API is running' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
