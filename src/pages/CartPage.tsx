import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { cart, CartItem } from '../lib/cart';
import { showToast } from '../lib/toast';

interface CartPageProps {
  onNavigate: (page: string) => void;
}

export default function CartPage({ onNavigate }: CartPageProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    try {
      const items = await cart.getItems();
      const totalAmount = await cart.getTotal();
      setCartItems(items);
      setTotal(totalAmount);
    } catch (error) {
      console.error('Failed to load cart:', error);
      showToast('Failed to load cart', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await cart.updateQuantity(productId, newQuantity);
      await loadCart();
      window.dispatchEvent(new Event('cartUpdated'));
      showToast('Cart updated', 'info');
    } catch (error) {
      console.error('Failed to update quantity:', error);
      showToast('Failed to update cart', 'error');
    }
  };

  const handleRemove = async (productId: string, name: string) => {
    try {
      await cart.removeItem(productId);
      await loadCart();
      window.dispatchEvent(new Event('cartUpdated'));
      showToast(`${name} removed from cart`, 'info');
    } catch (error) {
      console.error('Failed to remove item:', error);
      showToast('Failed to remove item', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading cart...</div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="page">
        <section className="page-header">
          <div className="container">
            <h1 className="page-title">Shopping Cart</h1>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="empty-cart">
              <ShoppingBag size={64} />
              <h3>Your cart is empty</h3>
              <p>Add some delicious items to get started</p>
              <button onClick={() => onNavigate('menu')} className="btn-primary">
                Browse Menu
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">{cartItems.length} item(s) in your cart</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map(item => (
                <div key={item.productId} className="cart-item">
                  <img
                    src={item.image || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
                    alt={item.name}
                    className="cart-item-image"
                  />

                  <div className="cart-item-details">
                    <h3 className="cart-item-name">{item.name}</h3>
                    <p className="cart-item-price">৳{item.price.toFixed(2)}</p>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        className="quantity-btn"
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        className="quantity-btn"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="cart-item-total">
                      ৳{(item.price * item.quantity).toFixed(2)}
                    </div>

                    <button
                      onClick={() => handleRemove(item.productId, item.name)}
                      className="btn-icon-danger"
                      title="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3 className="cart-summary-title">Order Summary</h3>

              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>৳{total.toFixed(2)}</span>
              </div>

              <div className="cart-summary-row">
                <span>Delivery Fee</span>
                <span>৳50.00</span>
              </div>

              <div className="cart-summary-divider"></div>

              <div className="cart-summary-row total">
                <span>Total</span>
                <span>৳{(total + 50).toFixed(2)}</span>
              </div>

              <button
                onClick={() => onNavigate('checkout')}
                className="btn-primary btn-block"
              >
                Proceed to Checkout
              </button>

              <button
                onClick={() => onNavigate('menu')}
                className="btn-secondary btn-block"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
