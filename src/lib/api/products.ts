import { supabase } from '../supabase';
import { Product } from '../cart';

const PRODUCTS_API_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/products`;

interface CreateProductData {
  name: string;
  category_id: string;
  description: string;
  price: number;
  image_url?: string;
  is_available?: boolean;
  is_featured?: boolean;
}

interface UpdateProductData {
  name?: string;
  category_id?: string;
  description?: string;
  price?: number;
  image_url?: string;
  is_available?: boolean;
  is_featured?: boolean;
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const { data: { session } } = await supabase.auth.getSession();

  return {
    'Authorization': `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(PRODUCTS_API_URL, { headers });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch products');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

export async function createProduct(productData: CreateProductData): Promise<any> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(PRODUCTS_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create product');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
}

export async function updateProduct(productId: string, productData: UpdateProductData): Promise<any> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${PRODUCTS_API_URL}/${productId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update product');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

export async function deleteProduct(productId: string): Promise<any> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${PRODUCTS_API_URL}/${productId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete product');
    }

    return await response.json();
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}
