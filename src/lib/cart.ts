import { supabase } from './supabase';

export interface CartItem {
  id?: string;
  productId: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
}

export interface Product {
  _id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  stock: number;
}

const CART_KEY = 'restaurant_cart';

function getLocalCart(): CartItem[] {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
}

function saveLocalCart(cart: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

async function isAuthenticated(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  return !!user;
}

export const cart = {
  async getItems(): Promise<CartItem[]> {
    if (await isAuthenticated()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          quantity,
          product_id,
          products (
            id,
            name,
            price,
            image_url
          )
        `)
        .eq('user_id', user.id);

      if (error) {
        console.error('Failed to fetch cart:', error);
        return [];
      }

      return (data || []).map((item: any) => ({
        id: item.id,
        productId: item.product_id,
        quantity: item.quantity,
        name: item.products.name,
        price: item.products.price,
        image: item.products.image_url || '',
      }));
    }

    return getLocalCart();
  },

  async addItem(item: Omit<CartItem, 'id'>): Promise<void> {
    if (await isAuthenticated()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', item.productId)
        .maybeSingle();

      if (existingItem) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existingItem.quantity + item.quantity })
          .eq('id', existingItem.id);

        if (error) throw new Error(`Failed to update cart: ${error.message}`);
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert([{
            user_id: user.id,
            product_id: item.productId,
            quantity: item.quantity,
          }]);

        if (error) throw new Error(`Failed to add to cart: ${error.message}`);
      }
    } else {
      const localCart = getLocalCart();
      const existingItem = localCart.find(i => i.productId === item.productId);

      if (existingItem) {
        existingItem.quantity += item.quantity;
      } else {
        localCart.push(item);
      }

      saveLocalCart(localCart);
    }
  },

  async updateQuantity(productId: string, quantity: number): Promise<void> {
    if (quantity <= 0) {
      await this.removeItem(productId);
      return;
    }

    if (await isAuthenticated()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('user_id', user.id)
        .eq('product_id', productId);

      if (error) throw new Error(`Failed to update quantity: ${error.message}`);
    } else {
      const localCart = getLocalCart();
      const item = localCart.find(i => i.productId === productId);

      if (item) {
        item.quantity = quantity;
        saveLocalCart(localCart);
      }
    }
  },

  async removeItem(productId: string): Promise<void> {
    if (await isAuthenticated()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);

      if (error) throw new Error(`Failed to remove item: ${error.message}`);
    } else {
      const localCart = getLocalCart();
      const filtered = localCart.filter(i => i.productId !== productId);
      saveLocalCart(filtered);
    }
  },

  async clear(): Promise<void> {
    if (await isAuthenticated()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) throw new Error(`Failed to clear cart: ${error.message}`);
    } else {
      localStorage.removeItem(CART_KEY);
    }
  },

  async getTotal(): Promise<number> {
    const items = await this.getItems();
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  async getCount(): Promise<number> {
    const items = await this.getItems();
    return items.reduce((sum, item) => sum + item.quantity, 0);
  },

  async syncLocalCartToServer(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const localCart = getLocalCart();
    if (localCart.length === 0) return;

    for (const item of localCart) {
      try {
        await this.addItem(item);
      } catch (error) {
        console.error('Failed to sync cart item:', error);
      }
    }

    localStorage.removeItem(CART_KEY);
  },
};
