# Products API Usage Guide

This guide demonstrates how to use the products API in the restaurant application.

## API Overview

The products API provides CRUD operations for managing restaurant menu items with admin-only access controls for create, update, and delete operations.

## Import

```typescript
import { productsApi, Product, CreateProductDto, UpdateProductDto } from './lib/products-api';
```

## Available Operations

### 1. Get All Products (Public)

```typescript
try {
  const products: Product[] = await productsApi.getAll();
  console.log('All products:', products);
} catch (error) {
  console.error('Error fetching products:', error.message);
}
```

### 2. Get Product by ID (Public)

```typescript
try {
  const product: Product | null = await productsApi.getById('product-id-here');
  if (product) {
    console.log('Product:', product);
  } else {
    console.log('Product not found');
  }
} catch (error) {
  console.error('Error fetching product:', error.message);
}
```

### 3. Get Products by Category (Public)

```typescript
try {
  const products: Product[] = await productsApi.getByCategory('category-id-here');
  console.log('Products in category:', products);
} catch (error) {
  console.error('Error fetching products:', error.message);
}
```

### 4. Get Featured Products (Public)

```typescript
try {
  const products: Product[] = await productsApi.getFeatured();
  console.log('Featured products:', products);
} catch (error) {
  console.error('Error fetching featured products:', error.message);
}
```

### 5. Create Product (Admin Only)

```typescript
try {
  const newProduct: CreateProductDto = {
    name: 'Deluxe Burger',
    description: 'A juicy burger with all the toppings',
    price: 450,
    category_id: 'category-id-here',
    image_url: 'https://example.com/burger.jpg',
    is_available: true,
    is_featured: false
  };

  const product: Product = await productsApi.create(newProduct);
  console.log('Created product:', product);
} catch (error) {
  console.error('Error creating product:', error.message);
  // Error: "Unauthorized: Admin access required" if not admin
}
```

### 6. Update Product (Admin Only)

```typescript
try {
  const updates: UpdateProductDto = {
    price: 500,
    is_featured: true
  };

  const product: Product = await productsApi.update('product-id-here', updates);
  console.log('Updated product:', product);
} catch (error) {
  console.error('Error updating product:', error.message);
  // Error: "Unauthorized: Admin access required" if not admin
}
```

### 7. Delete Product (Admin Only)

```typescript
try {
  await productsApi.delete('product-id-here');
  console.log('Product deleted successfully');
} catch (error) {
  console.error('Error deleting product:', error.message);
  // Error: "Unauthorized: Admin access required" if not admin
}
```

## Data Types

### Product

```typescript
interface Product {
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
```

### CreateProductDto

```typescript
interface CreateProductDto {
  category_id?: string | null;
  name: string;                    // Required
  description?: string | null;
  price: number;                   // Required, must be >= 0
  image_url?: string | null;
  is_available?: boolean;          // Default: true
  is_featured?: boolean;           // Default: false
}
```

### UpdateProductDto

```typescript
interface UpdateProductDto {
  category_id?: string | null;
  name?: string;
  description?: string | null;
  price?: number;                  // Must be >= 0 if provided
  image_url?: string | null;
  is_available?: boolean;
  is_featured?: boolean;
}
```

## Error Handling

All API methods throw errors with descriptive messages. Always wrap API calls in try-catch blocks:

```typescript
try {
  const products = await productsApi.getAll();
} catch (error) {
  if (error.message.includes('Unauthorized')) {
    // Handle authorization error
  } else if (error.message.includes('Failed to fetch')) {
    // Handle network/database error
  } else {
    // Handle validation error
  }
}
```

## Validation

The API includes built-in validation:

- **Name**: Required and cannot be empty
- **Price**: Required and must be >= 0
- **Admin Check**: Automatically checks if the user is an admin for create/update/delete operations

## Row Level Security (RLS)

The products table has RLS policies that:

1. Allow anyone (authenticated or not) to view available products
2. Allow admins to view all products (including unavailable ones)
3. Allow only admins to create, update, or delete products

## Usage in Components

Example integration in a React component:

```typescript
import { useState, useEffect } from 'react';
import { productsApi, Product } from '../lib/products-api';
import { showToast } from '../lib/toast';

function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await productsApi.getAll();
      setProducts(data);
    } catch (error) {
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await productsApi.delete(id);
      showToast('Product deleted', 'success');
      loadProducts();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {products.map(product => (
            <li key={product.id}>
              {product.name} - ৳{product.price}
              <button onClick={() => handleDelete(product.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

---

**Created by:** [Nafij Rahaman](https://nafij.vercel.app)
**Contact:** [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
**Phone:** 88019********
