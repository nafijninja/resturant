import { supabase } from './supabase';

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProductDto {
  category_id?: string | null;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  is_available?: boolean;
  is_featured?: boolean;
}

export interface UpdateProductDto {
  category_id?: string | null;
  name?: string;
  description?: string | null;
  price?: number;
  image_url?: string | null;
  is_available?: boolean;
  is_featured?: boolean;
}

async function isAdmin(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  return profile?.role === 'admin';
}

export const productsApi = {
  async getAll(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    return data || [];
  },

  async getById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch product: ${error.message}`);
    }

    return data;
  },

  async create(product: CreateProductDto): Promise<Product> {
    if (!(await isAdmin())) {
      throw new Error('Unauthorized: Admin access required');
    }

    if (!product.name || product.name.trim().length === 0) {
      throw new Error('Product name is required');
    }

    if (!product.price || product.price < 0) {
      throw new Error('Valid price is required');
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          ...product,
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create product: ${error.message}`);
    }

    return data;
  },

  async update(id: string, updates: UpdateProductDto): Promise<Product> {
    if (!(await isAdmin())) {
      throw new Error('Unauthorized: Admin access required');
    }

    if (!id) {
      throw new Error('Product ID is required');
    }

    if (updates.name !== undefined && updates.name.trim().length === 0) {
      throw new Error('Product name cannot be empty');
    }

    if (updates.price !== undefined && updates.price < 0) {
      throw new Error('Price cannot be negative');
    }

    const { data, error } = await supabase
      .from('products')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update product: ${error.message}`);
    }

    return data;
  },

  async delete(id: string): Promise<void> {
    if (!(await isAdmin())) {
      throw new Error('Unauthorized: Admin access required');
    }

    if (!id) {
      throw new Error('Product ID is required');
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete product: ${error.message}`);
    }
  },

  async getByCategory(categoryId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('category_id', categoryId)
      .eq('is_available', true)
      .order('name');

    if (error) {
      throw new Error(`Failed to fetch products by category: ${error.message}`);
    }

    return data || [];
  },

  async getFeatured(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_featured', true)
      .eq('is_available', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch featured products: ${error.message}`);
    }

    return data || [];
  },
};
