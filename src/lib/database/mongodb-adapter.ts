import { MongoClient, Db, ObjectId } from 'mongodb';
import type { DatabaseAdapter, Category, Product, CartItem, Order, OrderItem, Reservation, User } from './types';

export class MongoDBAdapter implements DatabaseAdapter {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  constructor(private uri: string) {}

  async initialize(): Promise<void> {
    this.client = new MongoClient(this.uri);
    await this.client.connect();
    this.db = this.client.db();

    await this.db.collection('categories').createIndex({ display_order: 1 });
    await this.db.collection('products').createIndex({ category_id: 1 });
    await this.db.collection('users').createIndex({ email: 1 }, { unique: true });
    await this.db.collection('cart_items').createIndex({ user_id: 1, product_id: 1 });
    await this.db.collection('orders').createIndex({ user_id: 1 });
    await this.db.collection('orders').createIndex({ order_number: 1 }, { unique: true });
    await this.db.collection('reservations').createIndex({ user_id: 1 });

    console.log('MongoDB database initialized');
  }

  private toId(obj: any): any {
    if (!obj) return obj;
    const { _id, ...rest } = obj;
    return { id: _id.toString(), ...rest };
  }


  async getCategories(): Promise<Category[]> {
    const categories = await this.db!.collection('categories').find().sort({ display_order: 1 }).toArray();
    return categories.map(this.toId);
  }

  async getCategoryById(id: string): Promise<Category | null> {
    const category = await this.db!.collection('categories').findOne({ _id: new ObjectId(id) });
    return category ? this.toId(category) : null;
  }

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const result = await this.db!.collection('categories').insertOne(category);
    return { id: result.insertedId.toString(), ...category };
  }

  async getProducts(categoryId?: string): Promise<Product[]> {
    const filter = categoryId ? { category_id: categoryId } : {};
    const products = await this.db!.collection('products').find(filter).toArray();
    return products.map(this.toId);
  }

  async getProductById(id: string): Promise<Product | null> {
    const product = await this.db!.collection('products').findOne({ _id: new ObjectId(id) });
    return product ? this.toId(product) : null;
  }

  async getFeaturedProducts(): Promise<Product[]> {
    const products = await this.db!.collection('products').find({ is_featured: true, is_available: true }).toArray();
    return products.map(this.toId);
  }

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const result = await this.db!.collection('products').insertOne(product);
    return { id: result.insertedId.toString(), ...product };
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const result = await this.db!.collection('products').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: product },
      { returnDocument: 'after' }
    );
    return this.toId(result);
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    const items = await this.db!.collection('cart_items').find({ user_id: userId }).toArray();

    const itemsWithProducts = await Promise.all(
      items.map(async (item) => {
        const product = await this.getProductById(item.product_id);
        return this.toId({ ...item, product });
      })
    );

    return itemsWithProducts;
  }

  async addToCart(userId: string, productId: string, quantity: number): Promise<CartItem> {
    const existing = await this.db!.collection('cart_items').findOne({ user_id: userId, product_id: productId });

    if (existing) {
      return this.updateCartItem(existing._id.toString(), existing.quantity + quantity);
    }

    const result = await this.db!.collection('cart_items').insertOne({
      user_id: userId,
      product_id: productId,
      quantity
    });

    const product = await this.getProductById(productId);
    return {
      id: result.insertedId.toString(),
      user_id: userId,
      product_id: productId,
      quantity,
      product: product!
    };
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const result = await this.db!.collection('cart_items').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { quantity } },
      { returnDocument: 'after' }
    );

    if (!result) {
      throw new Error('Failed to update cart item');
    }
    const product = await this.getProductById(result.product_id);
    return this.toId({ ...result, product });
  }

  async removeFromCart(id: string): Promise<void> {
    await this.db!.collection('cart_items').deleteOne({ _id: new ObjectId(id) });
  }

  async clearCart(userId: string): Promise<void> {
    await this.db!.collection('cart_items').deleteMany({ user_id: userId });
  }

  async getOrders(userId?: string): Promise<Order[]> {
    const filter = userId ? { user_id: userId } : {};
    const orders = await this.db!.collection('orders').find(filter).sort({ created_at: -1 }).toArray();
    return orders.map(this.toId);
  }

  async getOrderById(id: string): Promise<Order | null> {
    const order = await this.db!.collection('orders').findOne({ _id: new ObjectId(id) });
    return order ? this.toId(order) : null;
  }

  async createOrder(
    order: Omit<Order, 'id' | 'order_number' | 'created_at'>,
    items: Omit<OrderItem, 'id' | 'order_id'>[]
  ): Promise<Order> {
    const orderNumber = `ORD-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const result = await this.db!.collection('orders').insertOne({
      ...order,
      order_number: orderNumber,
      created_at: createdAt
    });

    const orderId = result.insertedId.toString();

    const orderItems = items.map(item => ({
      order_id: orderId,
      ...item
    }));

    await this.db!.collection('order_items').insertMany(orderItems);

    return { id: orderId, order_number: orderNumber, created_at: createdAt, ...order };
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const result = await this.db!.collection('orders').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    return this.toId(result);
  }

  async getReservations(userId?: string): Promise<Reservation[]> {
    const filter = userId ? { user_id: userId } : {};
    const reservations = await this.db!.collection('reservations').find(filter).sort({ reservation_date: -1 }).toArray();
    return reservations.map(this.toId);
  }

  async createReservation(reservation: Omit<Reservation, 'id'>): Promise<Reservation> {
    const result = await this.db!.collection('reservations').insertOne(reservation);
    return { id: result.insertedId.toString(), ...reservation };
  }

  async updateReservationStatus(id: string, status: string): Promise<Reservation> {
    const result = await this.db!.collection('reservations').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    return this.toId(result);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const user = await this.db!.collection('users').findOne({ email });
    return user ? this.toId(user) : null;
  }

  async createUser(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
    const createdAt = new Date().toISOString();
    const result = await this.db!.collection('users').insertOne({
      ...user,
      created_at: createdAt
    });
    return { id: result.insertedId.toString(), created_at: createdAt, ...user };
  }

  async getUserById(id: string): Promise<User | null> {
    const user = await this.db!.collection('users').findOne({ _id: new ObjectId(id) });
    return user ? this.toId(user) : null;
  }
}
