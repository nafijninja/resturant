import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import type { DatabaseAdapter, Category, Product, CartItem, Order, OrderItem, Reservation, User } from './types';

interface JsonDatabase {
  categories: Category[];
  products: Product[];
  users: User[];
  cart_items: CartItem[];
  orders: Order[];
  order_items: OrderItem[];
  reservations: Reservation[];
}

export class JsonAdapter implements DatabaseAdapter {
  private data: JsonDatabase = {
    categories: [],
    products: [],
    users: [],
    cart_items: [],
    orders: [],
    order_items: [],
    reservations: []
  };

  constructor(private dataDir: string) {}

  async initialize(): Promise<void> {
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }

    const dbPath = join(this.dataDir, 'database.json');

    if (existsSync(dbPath)) {
      const fileContent = readFileSync(dbPath, 'utf-8');
      this.data = JSON.parse(fileContent);
    } else {
      this.save();
    }

    console.log('JSON file database initialized');
  }

  private save(): void {
    const dbPath = join(this.dataDir, 'database.json');
    writeFileSync(dbPath, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async getCategories(): Promise<Category[]> {
    return [...this.data.categories].sort((a, b) => a.display_order - b.display_order);
  }

  async getCategoryById(id: string): Promise<Category | null> {
    return this.data.categories.find(c => c.id === id) || null;
  }

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const newCategory = { id: this.generateId(), ...category };
    this.data.categories.push(newCategory);
    this.save();
    return newCategory;
  }

  async getProducts(categoryId?: string): Promise<Product[]> {
    if (categoryId) {
      return this.data.products.filter(p => p.category_id === categoryId);
    }
    return [...this.data.products];
  }

  async getProductById(id: string): Promise<Product | null> {
    return this.data.products.find(p => p.id === id) || null;
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return this.data.products.filter(p => p.is_featured && p.is_available);
  }

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const newProduct = { id: this.generateId(), ...product };
    this.data.products.push(newProduct);
    this.save();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const index = this.data.products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Product not found');

    this.data.products[index] = { ...this.data.products[index], ...product };
    this.save();
    return this.data.products[index];
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    const items = this.data.cart_items.filter(item => item.user_id === userId);
    return items.map(item => ({
      ...item,
      product: this.data.products.find(p => p.id === item.product_id)
    }));
  }

  async addToCart(userId: string, productId: string, quantity: number): Promise<CartItem> {
    const existing = this.data.cart_items.find(
      item => item.user_id === userId && item.product_id === productId
    );

    if (existing) {
      return this.updateCartItem(existing.id, existing.quantity + quantity);
    }

    const newItem: CartItem = {
      id: this.generateId(),
      user_id: userId,
      product_id: productId,
      quantity,
      product: this.data.products.find(p => p.id === productId)
    };

    this.data.cart_items.push(newItem);
    this.save();
    return newItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const index = this.data.cart_items.findIndex(item => item.id === id);
    if (index === -1) throw new Error('Cart item not found');

    this.data.cart_items[index].quantity = quantity;
    this.save();

    const item = this.data.cart_items[index];
    return {
      ...item,
      product: this.data.products.find(p => p.id === item.product_id)
    };
  }

  async removeFromCart(id: string): Promise<void> {
    this.data.cart_items = this.data.cart_items.filter(item => item.id !== id);
    this.save();
  }

  async clearCart(userId: string): Promise<void> {
    this.data.cart_items = this.data.cart_items.filter(item => item.user_id !== userId);
    this.save();
  }

  async getOrders(userId?: string): Promise<Order[]> {
    if (userId) {
      return this.data.orders.filter(o => o.user_id === userId).sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
    return [...this.data.orders].sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async getOrderById(id: string): Promise<Order | null> {
    return this.data.orders.find(o => o.id === id) || null;
  }

  async createOrder(
    order: Omit<Order, 'id' | 'order_number' | 'created_at'>,
    items: Omit<OrderItem, 'id' | 'order_id'>[]
  ): Promise<Order> {
    const id = this.generateId();
    const orderNumber = `ORD-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const newOrder: Order = {
      id,
      order_number: orderNumber,
      created_at: createdAt,
      ...order
    };

    this.data.orders.push(newOrder);

    const orderItems = items.map(item => ({
      id: this.generateId(),
      order_id: id,
      ...item
    }));

    this.data.order_items.push(...orderItems);
    this.save();

    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const index = this.data.orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error('Order not found');

    this.data.orders[index].status = status;
    this.save();
    return this.data.orders[index];
  }

  async getReservations(userId?: string): Promise<Reservation[]> {
    if (userId) {
      return this.data.reservations.filter(r => r.user_id === userId).sort((a, b) =>
        new Date(b.reservation_date).getTime() - new Date(a.reservation_date).getTime()
      );
    }
    return [...this.data.reservations].sort((a, b) =>
      new Date(b.reservation_date).getTime() - new Date(a.reservation_date).getTime()
    );
  }

  async createReservation(reservation: Omit<Reservation, 'id'>): Promise<Reservation> {
    const newReservation = { id: this.generateId(), ...reservation };
    this.data.reservations.push(newReservation);
    this.save();
    return newReservation;
  }

  async updateReservationStatus(id: string, status: string): Promise<Reservation> {
    const index = this.data.reservations.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Reservation not found');

    this.data.reservations[index].status = status;
    this.save();
    return this.data.reservations[index];
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.data.users.find(u => u.email === email) || null;
  }

  async createUser(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
    const newUser: User = {
      id: this.generateId(),
      created_at: new Date().toISOString(),
      ...user
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.data.users.find(u => u.id === id) || null;
  }
}
