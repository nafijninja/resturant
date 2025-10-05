import { useState, useEffect } from 'react';
import { User, Settings, Package, Calendar, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { showToast } from '../lib/toast';

interface ProfilePageProps {
  onNavigate: (page: string) => void;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
}

interface Reservation {
  id: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  status: string;
}

export default function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'reservations'>('profile');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    loadProfileData();
    loadOrders();
    loadReservations();
  }, [user]);

  const loadProfileData = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setFullName(data.full_name || '');
        setPhone(data.phone || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadOrders = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('id, order_number, status, total_amount, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const loadReservations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('id, reservation_date, reservation_time, guest_count, status')
        .eq('user_id', user.id)
        .order('reservation_date', { ascending: false })
        .limit(10);

      if (error) throw error;
      setReservations(data || []);
    } catch (error) {
      console.error('Error loading reservations:', error);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone
        })
        .eq('id', user.id);

      if (error) throw error;

      showToast('Profile updated successfully!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onNavigate('home');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'preparing':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'delivered':
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  if (!user) {
    return (
      <div className="page">
        <section className="py-20">
          <div className="container text-center">
            <h1 className="text-4xl font-bold mb-4">Please Login</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">You need to be logged in to view your profile.</p>
            <button onClick={() => onNavigate('login')} className="btn-primary">
              Go to Login
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="py-20">
        <div className="container">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2">My Profile</h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Manage your account and view your activity
                </p>
              </div>
              {user.role === 'admin' && (
                <button
                  onClick={() => onNavigate('admin')}
                  className="btn-primary"
                >
                  <Settings size={18} className="inline mr-2" />
                  Admin Dashboard
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`px-6 py-4 font-medium transition-colors ${
                      activeTab === 'profile'
                        ? 'border-b-2 border-orange-500 text-orange-500'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <User size={18} className="inline mr-2" />
                    Profile
                  </button>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className={`px-6 py-4 font-medium transition-colors ${
                      activeTab === 'orders'
                        ? 'border-b-2 border-orange-500 text-orange-500'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <Package size={18} className="inline mr-2" />
                    Orders
                  </button>
                  <button
                    onClick={() => setActiveTab('reservations')}
                    className={`px-6 py-4 font-medium transition-colors ${
                      activeTab === 'reservations'
                        ? 'border-b-2 border-orange-500 text-orange-500'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <Calendar size={18} className="inline mr-2" />
                    Reservations
                  </button>
                </div>
              </div>

              <div className="p-6">
                {activeTab === 'profile' && (
                  <div className="max-w-2xl">
                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                      <div>
                        <label className="form-label">Email</label>
                        <input
                          type="email"
                          value={user.email}
                          disabled
                          className="form-input bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                        />
                        <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
                      </div>

                      <div>
                        <label className="form-label">Full Name</label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="form-input"
                          required
                        />
                      </div>

                      <div>
                        <label className="form-label">Phone Number</label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="form-input"
                          placeholder="+880 1234 567890"
                        />
                      </div>

                      <div>
                        <label className="form-label">Role</label>
                        <input
                          type="text"
                          value={user.role}
                          disabled
                          className="form-input bg-gray-100 dark:bg-gray-700 cursor-not-allowed capitalize"
                        />
                      </div>

                      <div className="flex gap-4">
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={loading}
                        >
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="btn-secondary flex items-center gap-2"
                        >
                          <LogOut size={18} />
                          Logout
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div>
                    <h3 className="text-xl font-bold mb-4">Recent Orders</h3>
                    {orders.length === 0 ? (
                      <div className="text-center py-12">
                        <Package size={48} className="mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">No orders yet</p>
                        <button
                          onClick={() => onNavigate('menu')}
                          className="btn-primary mt-4"
                        >
                          Browse Menu
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <div
                            key={order.id}
                            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-orange-500 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-bold">Order #{order.order_number}</h4>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                {order.status}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                              <span>{new Date(order.created_at).toLocaleDateString()}</span>
                              <span className="font-bold text-orange-500">${order.total_amount.toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'reservations' && (
                  <div>
                    <h3 className="text-xl font-bold mb-4">My Reservations</h3>
                    {reservations.length === 0 ? (
                      <div className="text-center py-12">
                        <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">No reservations yet</p>
                        <button
                          onClick={() => onNavigate('reservation')}
                          className="btn-primary mt-4"
                        >
                          Make a Reservation
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {reservations.map((reservation) => (
                          <div
                            key={reservation.id}
                            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-orange-500 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-bold">
                                {new Date(reservation.reservation_date).toLocaleDateString()} at {reservation.reservation_time}
                              </h4>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(reservation.status)}`}>
                                {reservation.status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {reservation.guest_count} {reservation.guest_count === 1 ? 'Guest' : 'Guests'}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
