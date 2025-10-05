export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface ShippingInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  user_id: string | null;
  items: OrderItem[];
  total: number;
  shipping_info: ShippingInfo;
  payment_status: 'pending' | 'paid' | 'cancelled';
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  payment_method: string;
  bkash_number: string;
  transaction_id: string;
  amount: number;
  status: 'pending' | 'verified' | 'rejected';
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentWithOrder extends Payment {
  orders: Order;
}

export interface CheckoutRequest {
  userId?: string;
  items: OrderItem[];
  total: number;
  shippingInfo: ShippingInfo;
  payment: {
    bkashNumber: string;
    transactionId: string;
    amount: number;
  };
}

export interface CheckoutResponse {
  success: boolean;
  order: {
    id: string;
    total: number;
    paymentStatus: string;
    orderStatus: string;
    createdAt: string;
  };
  payment: {
    id: string;
    status: string;
  };
}
