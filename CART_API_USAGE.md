# Cart API Usage Guide

This guide demonstrates how to use the cart functionality in the restaurant application.

## Overview

The cart system automatically handles both:
- **Authenticated users**: Cart stored in Supabase database
- **Guest users**: Cart stored in localStorage

The cart API seamlessly switches between storage methods based on authentication status.

## Import

```typescript
import { cart, CartItem } from './lib/cart';
```

## Available Operations

### 1. Get Cart Items

```typescript
try {
  const items: CartItem[] = await cart.getItems();
  console.log('Cart items:', items);
} catch (error) {
  console.error('Error fetching cart:', error);
}
```

### 2. Add Item to Cart

```typescript
try {
  await cart.addItem({
    productId: 'product-id-here',
    quantity: 2,
    name: 'Deluxe Burger',
    price: 450,
    image: 'https://example.com/burger.jpg'
  });
  console.log('Item added to cart');
} catch (error) {
  console.error('Error adding to cart:', error);
}
```

If the item already exists in the cart, the quantity will be incremented.

### 3. Update Item Quantity

```typescript
try {
  await cart.updateQuantity('product-id-here', 5);
  console.log('Quantity updated');
} catch (error) {
  console.error('Error updating quantity:', error);
}
```

If quantity is set to 0 or less, the item will be removed from cart.

### 4. Remove Item from Cart

```typescript
try {
  await cart.removeItem('product-id-here');
  console.log('Item removed from cart');
} catch (error) {
  console.error('Error removing item:', error);
}
```

### 5. Clear Entire Cart

```typescript
try {
  await cart.clear();
  console.log('Cart cleared');
} catch (error) {
  console.error('Error clearing cart:', error);
}
```

### 6. Get Cart Total

```typescript
try {
  const total: number = await cart.getTotal();
  console.log('Cart total: ৳', total.toFixed(2));
} catch (error) {
  console.error('Error calculating total:', error);
}
```

### 7. Get Cart Item Count

```typescript
try {
  const count: number = await cart.getCount();
  console.log('Total items in cart:', count);
} catch (error) {
  console.error('Error getting count:', error);
}
```

### 8. Sync Local Cart to Server

This method is automatically called when a user signs in. It transfers items from localStorage to the database.

```typescript
try {
  await cart.syncLocalCartToServer();
  console.log('Cart synced to server');
} catch (error) {
  console.error('Error syncing cart:', error);
}
```

## Data Types

### CartItem

```typescript
interface CartItem {
  id?: string;           // Database ID (only present for authenticated users)
  productId: string;     // Product ID
  quantity: number;      // Number of items
  name: string;          // Product name
  price: number;         // Product price
  image: string;         // Product image URL
}
```

## Storage Behavior

### For Guest Users (Not Authenticated)
- Cart stored in `localStorage` under key `restaurant_cart`
- Persists across browser sessions
- Limited to single device

### For Authenticated Users
- Cart stored in Supabase `cart_items` table
- Accessible across all devices
- When user signs in, localStorage cart is automatically synced to database

## Cart Update Events

The cart emits custom events when updated. Listen for these events to update UI:

```typescript
window.addEventListener('cartUpdated', async () => {
  const count = await cart.getCount();
  updateCartBadge(count);
});
```

Remember to dispatch the event after cart operations:

```typescript
await cart.addItem(item);
window.dispatchEvent(new Event('cartUpdated'));
```

## Usage in Components

### Example: Product Card with Add to Cart

```typescript
import { useState } from 'react';
import { cart } from '../lib/cart';
import { showToast } from '../lib/toast';

function ProductCard({ product }) {
  const handleAddToCart = async () => {
    try {
      await cart.addItem({
        productId: product.id,
        quantity: 1,
        name: product.name,
        price: product.price,
        image: product.image_url || ''
      });

      showToast(`${product.name} added to cart`, 'success');
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      showToast('Failed to add to cart', 'error');
    }
  };

  return (
    <div className="product-card">
      <img src={product.image_url} alt={product.name} />
      <h3>{product.name}</h3>
      <p>৳{product.price}</p>
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}
```

### Example: Cart Page

```typescript
import { useState, useEffect } from 'react';
import { cart, CartItem } from '../lib/cart';
import { showToast } from '../lib/toast';

function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    try {
      const cartItems = await cart.getItems();
      const cartTotal = await cart.getTotal();
      setItems(cartItems);
      setTotal(cartTotal);
    } catch (error) {
      showToast('Failed to load cart', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId: string, newQuantity: number) => {
    try {
      await cart.updateQuantity(productId, newQuantity);
      await loadCart();
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      showToast('Failed to update quantity', 'error');
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await cart.removeItem(productId);
      await loadCart();
      window.dispatchEvent(new Event('cartUpdated'));
      showToast('Item removed', 'success');
    } catch (error) {
      showToast('Failed to remove item', 'error');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Shopping Cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          {items.map(item => (
            <div key={item.productId}>
              <h3>{item.name}</h3>
              <p>৳{item.price} x {item.quantity}</p>
              <button onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>+</button>
              <button onClick={() => handleRemove(item.productId)}>Remove</button>
            </div>
          ))}
          <h2>Total: ৳{total.toFixed(2)}</h2>
        </>
      )}
    </div>
  );
}
```

### Example: Cart Badge in Header

```typescript
import { useState, useEffect } from 'react';
import { cart } from '../lib/cart';

function Header() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const loadCount = async () => {
      const count = await cart.getCount();
      setCartCount(count);
    };

    loadCount();

    const handleCartUpdate = async () => {
      const count = await cart.getCount();
      setCartCount(count);
    };

    window.addEventListener('cartUpdated', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, []);

  return (
    <header>
      <nav>
        <button>
          Cart
          {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </button>
      </nav>
    </header>
  );
}
```

## Checkout Integration

When processing checkout, retrieve cart items and clear cart after successful order:

```typescript
async function checkout() {
  try {
    const cartItems = await cart.getItems();
    const total = await cart.getTotal();

    // Create order with cartItems and total
    const order = await createOrder(cartItems, total);

    // Clear cart after successful order
    await cart.clear();
    window.dispatchEvent(new Event('cartUpdated'));

    return order;
  } catch (error) {
    console.error('Checkout failed:', error);
    throw error;
  }
}
```

## Row Level Security (RLS)

The `cart_items` table has RLS policies that ensure:

1. Users can only view their own cart items
2. Users can only add/update/delete their own cart items
3. Cart items are automatically deleted when a user is deleted (CASCADE)

## Best Practices

1. **Always use try-catch**: All cart operations are async and can fail
2. **Emit events**: Dispatch `cartUpdated` event after modifying cart
3. **Handle loading states**: Show loading indicators during async operations
4. **Validate quantities**: Check that quantities are positive before updating
5. **Sync on login**: Cart automatically syncs when user signs in
6. **Error feedback**: Show user-friendly error messages using toast notifications

---

**Created by:** [Nafij Rahaman](https://nafij.vercel.app)
**Contact:** [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
**Phone:** 88019********
