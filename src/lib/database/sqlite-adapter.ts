import Database from 'better-sqlite3';
import type { DatabaseAdapter, Category, Product, CartItem, Order, OrderItem, Reservation, User } from './types';

export class SQLiteAdapter implements DatabaseAdapter {
  private db: Database.Database | null = null;

  constructor(private filename: string) {}

  async initialize(): Promise<void> {
    this.db = new Database(this.filename);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        display_order INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        image_url TEXT,
        is_available INTEGER DEFAULT 1,
        is_featured INTEGER DEFAULT 0,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        phone TEXT,
        role TEXT DEFAULT 'user',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS cart_items (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        order_number TEXT UNIQUE NOT NULL,
        status TEXT DEFAULT 'pending',
        total_amount REAL NOT NULL,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        delivery_address TEXT NOT NULL,
        notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );

      CREATE TABLE IF NOT EXISTS reservations (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        reservation_date TEXT NOT NULL,
        reservation_time TEXT NOT NULL,
        guest_count INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        special_requests TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `);

    console.log('SQLite database initialized');
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async getCategories(): Promise<Category[]> {
    const stmt = this.db!.prepare('SELECT * FROM categories ORDER BY display_order');
    return stmt.all() as Category[];
  }

  async getCategoryById(id: string): Promise<Category | null> {
    const stmt = this.db!.prepare('SELECT * FROM categories WHERE id = ?');
    return stmt.get(id) as Category || null;
  }

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const id = this.generateId();
    const stmt = this.db!.prepare('INSERT INTO categories (id, name, description, display_order) VALUES (?, ?, ?, ?)');
    stmt.run(id, category.name, category.description, category.display_order);
    return { id, ...category };
  }

  async getProducts(categoryId?: string): Promise<Product[]> {
    if (categoryId) {
      const stmt = this.db!.prepare('SELECT * FROM products WHERE category_id = ?');
      return stmt.all(categoryId) as Product[];
    }
    const stmt = this.db!.prepare('SELECT * FROM products');
    return stmt.all() as Product[];
  }

  async getProductById(id: string): Promise<Product | null> {
    const stmt = this.db!.prepare('SELECT * FROM products WHERE id = ?');
    return stmt.get(id) as Product || null;
  }

  async getFeaturedProducts(): Promise<Product[]> {
    const stmt = this.db!.prepare('SELECT * FROM products WHERE is_featured = 1 AND is_available = 1');
    return stmt.all() as Product[];
  }

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const id = this.generateId();
    const stmt = this.db!.prepare(`
      INSERT INTO products (id, category_id, name, description, price, image_url, is_available, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      id,
      product.category_id,
      product.name,
      product.description,
      product.price,
      product.image_url,
      product.is_available ? 1 : 0,
      product.is_featured ? 1 : 0
    );
    return { id, ...product };
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const existing = await this.getProductById(id);
    if (!existing) throw new Error('Product not found');

    const updated = { ...existing, ...product };
    const stmt = this.db!.prepare(`
      UPDATE products SET category_id = ?, name = ?, description = ?, price = ?,
      image_url = ?, is_available = ?, is_featured = ? WHERE id = ?
    `);
    stmt.run(
      updated.category_id,
      updated.name,
      updated.description,
      updated.price,
      updated.image_url,
      updated.is_available ? 1 : 0,
      updated.is_featured ? 1 : 0,
      id
    );
    return updated;
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    const stmt = this.db!.prepare(`
      SELECT c.*, p.* FROM cart_items c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `);
    const rows = stmt.all(userId) as any[];
    return rows.map(row => ({
      id: row.id,
      user_id: row.user_id,
      product_id: row.product_id,
      quantity: row.quantity,
      product: {
        id: row.product_id,
        category_id: row.category_id,
        name: row.name,
        description: row.description,
        price: row.price,
        image_url: row.image_url,
        is_available: !!row.is_available,
        is_featured: !!row.is_featured
      }
    }));
  }

  async addToCart(userId: string, productId: string, quantity: number): Promise<CartItem> {
    const existing = this.db!.prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?').get(userId, productId) as CartItem | undefined;

    if (existing) {
      return this.updateCartItem(existing.id, existing.quantity + quantity);
    }

    const id = this.generateId();
    const stmt = this.db!.prepare('INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)');
    stmt.run(id, userId, productId, quantity);

    const items = await this.getCartItems(userId);
    return items.find(item => item.id === id)!;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const stmt = this.db!.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?');
    stmt.run(quantity, id);

    const item = this.db!.prepare('SELECT * FROM cart_items WHERE id = ?').get(id) as CartItem;
    const items = await this.getCartItems(item.user_id);
    return items.find(i => i.id === id)!;
  }

  async removeFromCart(id: string): Promise<void> {
    const stmt = this.db!.prepare('DELETE FROM cart_items WHERE id = ?');
    stmt.run(id);
  }

  async clearCart(userId: string): Promise<void> {
    const stmt = this.db!.prepare('DELETE FROM cart_items WHERE user_id = ?');
    stmt.run(userId);
  }

  async getOrders(userId?: string): Promise<Order[]> {
    if (userId) {
      const stmt = this.db!.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC');
      return stmt.all(userId) as Order[];
    }
    const stmt = this.db!.prepare('SELECT * FROM orders ORDER BY created_at DESC');
    return stmt.all() as Order[];
  }

  async getOrderById(id: string): Promise<Order | null> {
    const stmt = this.db!.prepare('SELECT * FROM orders WHERE id = ?');
    return stmt.get(id) as Order || null;
  }

  async createOrder(
    order: Omit<Order, 'id' | 'order_number' | 'created_at'>,
    items: Omit<OrderItem, 'id' | 'order_id'>[]
  ): Promise<Order> {
    const id = this.generateId();
    const orderNumber = `ORD-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const stmt = this.db!.prepare(`
      INSERT INTO orders (id, user_id, order_number, status, total_amount, customer_name, customer_email, customer_phone, delivery_address, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      id,
      order.user_id,
      orderNumber,
      order.status,
      order.total_amount,
      order.customer_name,
      order.customer_email,
      order.customer_phone,
      order.delivery_address,
      order.notes || null,
      createdAt
    );

    const itemStmt = this.db!.prepare(`
      INSERT INTO order_items (id, order_id, product_id, product_name, quantity, price)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const item of items) {
      itemStmt.run(this.generateId(), id, item.product_id, item.product_name, item.quantity, item.price);
    }

    return { id, order_number: orderNumber, created_at: createdAt, ...order };
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const stmt = this.db!.prepare('UPDATE orders SET status = ? WHERE id = ?');
    stmt.run(status, id);
    return (await this.getOrderById(id))!;
  }

  async getReservations(userId?: string): Promise<Reservation[]> {
    if (userId) {
      const stmt = this.db!.prepare('SELECT * FROM reservations WHERE user_id = ? ORDER BY reservation_date DESC');
      return stmt.all(userId) as Reservation[];
    }
    const stmt = this.db!.prepare('SELECT * FROM reservations ORDER BY reservation_date DESC');
    return stmt.all() as Reservation[];
  }

  async createReservation(reservation: Omit<Reservation, 'id'>): Promise<Reservation> {
    const id = this.generateId();
    const stmt = this.db!.prepare(`
      INSERT INTO reservations (id, user_id, customer_name, customer_email, customer_phone, reservation_date, reservation_time, guest_count, status, special_requests)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      id,
      reservation.user_id || null,
      reservation.customer_name,
      reservation.customer_email,
      reservation.customer_phone,
      reservation.reservation_date,
      reservation.reservation_time,
      reservation.guest_count,
      reservation.status,
      reservation.special_requests || null
    );
    return { id, ...reservation };
  }

  async updateReservationStatus(id: string, status: string): Promise<Reservation> {
    const stmt = this.db!.prepare('UPDATE reservations SET status = ? WHERE id = ?');
    stmt.run(status, id);
    const reservation = this.db!.prepare('SELECT * FROM reservations WHERE id = ?').get(id) as Reservation;
    return reservation;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const stmt = this.db!.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email) as User || null;
  }

  async createUser(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
    const id = this.generateId();
    const createdAt = new Date().toISOString();
    const stmt = this.db!.prepare(`
      INSERT INTO users (id, email, password_hash, full_name, phone, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, user.email, user.password_hash, user.full_name, user.phone || null, user.role, createdAt);
    return { id, created_at: createdAt, ...user };
  }

  async getUserById(id: string): Promise<User | null> {
    const stmt = this.db!.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id) as User || null;
  }
}
