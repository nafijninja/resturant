import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cart } from '../lib/cart';
import { showToast } from '../lib/toast';
import type { CheckoutRequest, CheckoutResponse } from '../lib/types/order';
import {
  validateRequired,
  validateEmail,
  validatePhone,
  validateBkashNumber,
  validateTransactionId
} from '../lib/validation';

interface CheckoutPageProps {
  onNavigate: (page: string) => void;
}

export default function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    city: '',
    postalCode: '',
    notes: '',
    bkashNumber: '',
    transactionId: '',
    amount: ''
  });

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);

      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (profile) {
          setFormData(prev => ({
            ...prev,
            customerName: profile.full_name || '',
            customerEmail: profile.email || '',
            customerPhone: profile.phone || ''
          }));
        }
      }
    };

    const loadCart = async () => {
      const items = await cart.getItems();
      if (items.length === 0) {
        showToast('Your cart is empty', 'error');
        onNavigate('cart');
        return;
      }

      const cartTotal = await cart.getTotal();
      const total = cartTotal + 50;
      setFormData(prev => ({ ...prev, amount: total.toFixed(2) }));
    };

    checkUser();
    loadCart();
  }, [onNavigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validations = [
      validateRequired(formData.customerName, 'Customer name'),
      validateEmail(formData.customerEmail),
      validatePhone(formData.customerPhone),
      validateRequired(formData.deliveryAddress, 'Delivery address'),
      validateRequired(formData.city, 'City'),
      validateRequired(formData.postalCode, 'Postal code'),
      validateBkashNumber(formData.bkashNumber),
      validateTransactionId(formData.transactionId)
    ];

    const firstError = validations.find(v => !v.isValid);
    if (firstError) {
      showToast(firstError.error || 'Please fill in all required fields', 'error');
      return;
    }

    setLoading(true);

    try {
      const cartItems = await cart.getItems();
      const cartTotal = await cart.getTotal();
      const total = cartTotal + 50;

      const checkoutData: CheckoutRequest = {
        userId: user?.id,
        items: cartItems.map(item => ({
          id: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total: total,
        shippingInfo: {
          name: formData.customerName,
          email: formData.customerEmail,
          phone: formData.customerPhone,
          address: formData.deliveryAddress,
          city: formData.city,
          postalCode: formData.postalCode
        },
        payment: {
          bkashNumber: formData.bkashNumber,
          transactionId: formData.transactionId,
          amount: total
        }
      };

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/checkout`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(checkoutData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create order');
      }

      const result: CheckoutResponse = await response.json();

      await cart.clear();
      window.dispatchEvent(new Event('cartUpdated'));

      setOrderNumber(result.order.id);
      setOrderComplete(true);
      showToast('Order placed successfully!', 'success');
    } catch (error: any) {
      console.error('Error placing order:', error);
      showToast(error.message || 'Failed to place order', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="page">
        <section className="section">
          <div className="container">
            <div className="order-success">
              <CheckCircle size={64} className="success-icon" />
              <h2>Order Placed Successfully!</h2>
              <p>Your order number is: <strong>{orderNumber}</strong></p>
              <p>We will verify your payment and contact you shortly.</p>
              <div className="order-success-actions">
                <button onClick={() => onNavigate('home')} className="btn-primary">
                  Back to Home
                </button>
                <button onClick={() => onNavigate('menu')} className="btn-secondary">
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const [cartTotal, setCartTotal] = useState(0);
  const deliveryFee = 50;
  const total = cartTotal + deliveryFee;

  useEffect(() => {
    const loadTotal = async () => {
      const total = await cart.getTotal();
      setCartTotal(total);
    };
    loadTotal();
  }, []);

  return (
    <div className="page">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">Complete your order</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="checkout-layout">
            <div className="checkout-form">
              <h3 className="form-section-title">Customer Information</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    name="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Address *</label>
                  <textarea
                    name="deliveryAddress"
                    value={formData.deliveryAddress}
                    onChange={handleChange}
                    className="form-textarea"
                    rows={3}
                    required
                  ></textarea>
                </div>

                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Postal Code *</label>
                  <input
                    type="text"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Order Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="form-textarea"
                    rows={2}
                    placeholder="Any special instructions..."
                  ></textarea>
                </div>

                <h3 className="form-section-title">bKash Payment Details</h3>

                <div className="payment-info">
                  <p>Please send payment to: <strong>01712345678</strong></p>
                  <p>Amount: <strong>৳{total.toFixed(2)}</strong></p>
                </div>

                <div className="form-group">
                  <label className="form-label">Your bKash Number *</label>
                  <input
                    type="tel"
                    name="bkashNumber"
                    value={formData.bkashNumber}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="01XXXXXXXXX"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Transaction ID *</label>
                  <input
                    type="text"
                    name="transactionId"
                    value={formData.transactionId}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter bKash transaction ID"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Place Order'}
                </button>
              </form>
            </div>

            <div className="checkout-summary">
              <h3 className="cart-summary-title">Order Summary</h3>

              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>৳{cartTotal.toFixed(2)}</span>
              </div>

              <div className="cart-summary-row">
                <span>Delivery Fee</span>
                <span>৳{deliveryFee.toFixed(2)}</span>
              </div>

              <div className="cart-summary-divider"></div>

              <div className="cart-summary-row total">
                <span>Total</span>
                <span>৳{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
