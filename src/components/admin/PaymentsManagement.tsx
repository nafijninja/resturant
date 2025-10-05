import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { CreditCard, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { showToast } from '../../lib/toast';

interface Payment {
  id: string;
  order_id: string;
  payment_method: string;
  bkash_number: string;
  transaction_id: string;
  amount: number;
  status: string;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  verified: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800'
};

export default function PaymentsManagement() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedPayment, setExpandedPayment] = useState<string | null>(null);
  const [processingPayment, setProcessingPayment] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayments(data || []);
    } catch (error) {
      console.error('Error fetching payments:', error);
      showToast('Failed to load payments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (paymentId: string) => {
    setProcessingPayment(paymentId);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error: paymentError } = await supabase
        .from('payments')
        .update({
          status: 'verified',
          verified_by: user?.id,
          verified_at: new Date().toISOString()
        })
        .eq('id', paymentId);

      if (paymentError) throw paymentError;

      const payment = payments.find(p => p.id === paymentId);
      if (payment) {
        const { error: orderError } = await supabase
          .from('orders')
          .update({ payment_status: 'paid' })
          .eq('id', payment.order_id);

        if (orderError) throw orderError;
      }

      showToast('Payment verified successfully', 'success');
      fetchPayments();
    } catch (error) {
      console.error('Error verifying payment:', error);
      showToast('Failed to verify payment', 'error');
    } finally {
      setProcessingPayment(null);
    }
  };

  const rejectPayment = async (paymentId: string) => {
    const reason = rejectionReason[paymentId];
    if (!reason || reason.trim() === '') {
      showToast('Please provide a rejection reason', 'error');
      return;
    }

    setProcessingPayment(paymentId);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error: paymentError } = await supabase
        .from('payments')
        .update({
          status: 'rejected',
          verified_by: user?.id,
          verified_at: new Date().toISOString(),
          rejection_reason: reason
        })
        .eq('id', paymentId);

      if (paymentError) throw paymentError;

      const payment = payments.find(p => p.id === paymentId);
      if (payment) {
        const { error: orderError } = await supabase
          .from('orders')
          .update({ payment_status: 'cancelled' })
          .eq('id', payment.order_id);

        if (orderError) throw orderError;
      }

      showToast('Payment rejected', 'success');
      setRejectionReason({ ...rejectionReason, [paymentId]: '' });
      fetchPayments();
    } catch (error) {
      console.error('Error rejecting payment:', error);
      showToast('Failed to reject payment', 'error');
    } finally {
      setProcessingPayment(null);
    }
  };

  const toggleExpand = (paymentId: string) => {
    setExpandedPayment(expandedPayment === paymentId ? null : paymentId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const pendingPayments = payments.filter(p => p.status === 'pending');
  const verifiedPayments = payments.filter(p => p.status === 'verified');
  const rejectedPayments = payments.filter(p => p.status === 'rejected');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CreditCard className="w-8 h-8 text-orange-500" />
          <h2 className="text-2xl font-bold text-gray-900">Payments Management</h2>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="text-gray-600">
            <span className="font-semibold text-yellow-600">{pendingPayments.length}</span> Pending
          </div>
          <div className="text-gray-600">
            <span className="font-semibold text-green-600">{verifiedPayments.length}</span> Verified
          </div>
          <div className="text-gray-600">
            <span className="font-semibold text-red-600">{rejectedPayments.length}</span> Rejected
          </div>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No payments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((payment) => (
            <div key={payment.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleExpand(payment.id)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      {expandedPayment === payment.id ? (
                        <ChevronUp className="w-5 h-5 text-gray-600" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-600" />
                      )}
                    </button>
                    <div>
                      <p className="font-semibold text-gray-900">Payment #{payment.id.slice(0, 8)}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(payment.created_at).toLocaleDateString()} at{' '}
                        {new Date(payment.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[payment.status as keyof typeof statusColors]}`}>
                      {payment.status}
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      ${payment.amount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {expandedPayment === payment.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Payment Details</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p><span className="font-medium">Method:</span> {payment.payment_method.toUpperCase()}</p>
                          <p><span className="font-medium">bKash Number:</span> {payment.bkash_number}</p>
                          <p><span className="font-medium">Transaction ID:</span> {payment.transaction_id}</p>
                          <p><span className="font-medium">Order ID:</span> {payment.order_id.slice(0, 8)}</p>
                        </div>
                      </div>

                      {payment.status === 'verified' && (
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Verification Details</h4>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p><span className="font-medium">Verified At:</span> {payment.verified_at ? new Date(payment.verified_at).toLocaleString() : 'N/A'}</p>
                            <p><span className="font-medium">Verified By:</span> {payment.verified_by?.slice(0, 8)}</p>
                          </div>
                        </div>
                      )}

                      {payment.status === 'rejected' && (
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Rejection Details</h4>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p><span className="font-medium">Rejected At:</span> {payment.verified_at ? new Date(payment.verified_at).toLocaleString() : 'N/A'}</p>
                            <p><span className="font-medium">Reason:</span> {payment.rejection_reason}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {payment.status === 'pending' && (
                      <div className="space-y-3 pt-4 border-t border-gray-200">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Rejection Reason (optional)
                          </label>
                          <textarea
                            value={rejectionReason[payment.id] || ''}
                            onChange={(e) => setRejectionReason({ ...rejectionReason, [payment.id]: e.target.value })}
                            placeholder="Enter reason for rejection..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                            rows={2}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => verifyPayment(payment.id)}
                            disabled={processingPayment === payment.id}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Verify Payment
                          </button>
                          <button
                            onClick={() => rejectPayment(payment.id)}
                            disabled={processingPayment === payment.id}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject Payment
                          </button>
                          {processingPayment === payment.id && (
                            <div className="flex items-center">
                              <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
