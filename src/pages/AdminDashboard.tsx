import { useState, useEffect } from 'react';
import { LayoutDashboard, Package, CreditCard, UtensilsCrossed, Calendar, Users, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from '../lib/auth';
import { showToast } from '../lib/toast';
import OrdersManagement from '../components/admin/OrdersManagement';
import PaymentsManagement from '../components/admin/PaymentsManagement';
import MenuManagement from '../components/admin/MenuManagement';
import ReservationsManagement from '../components/admin/ReservationsManagement';
import UsersManagement from '../components/admin/UsersManagement';
import { supabase } from '../lib/supabase';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

type AdminView = 'overview' | 'orders' | 'payments' | 'menu' | 'reservations' | 'users';

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user, loading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<AdminView>('overview');
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingPayments: 0,
    totalProducts: 0,
    upcomingReservations: 0,
    totalUsers: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        showToast('Please login to access admin dashboard', 'error');
        onNavigate('login');
        return;
      }

      if (user.role !== 'admin') {
        showToast('Access denied. Admin privileges required.', 'error');
        onNavigate('home');
        return;
      }

      loadStats();
    }
  }, [user, authLoading, onNavigate]);

  const loadStats = async () => {
    try {
      const [ordersRes, paymentsRes, productsRes, reservationsRes, usersRes] = await Promise.all([
        supabase.from('orders').select('id', { count: 'exact', head: true }),
        supabase.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('reservations').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('profiles').select('id', { count: 'exact', head: true })
      ]);

      setStats({
        totalOrders: ordersRes.count || 0,
        pendingPayments: paymentsRes.count || 0,
        totalProducts: productsRes.count || 0,
        upcomingReservations: reservationsRes.count || 0,
        totalUsers: usersRes.count || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      showToast('Logged out successfully', 'success');
      onNavigate('home');
    } catch (error) {
      console.error('Error logging out:', error);
      showToast('Failed to logout', 'error');
    }
  };

  if (authLoading || !user || user.role !== 'admin') {
    return null;
  }

  const navItems = [
    { id: 'overview' as AdminView, label: 'Overview', icon: LayoutDashboard },
    { id: 'orders' as AdminView, label: 'Orders', icon: Package },
    { id: 'payments' as AdminView, label: 'Payments', icon: CreditCard },
    { id: 'menu' as AdminView, label: 'Menu', icon: UtensilsCrossed },
    { id: 'reservations' as AdminView, label: 'Reservations', icon: Calendar },
    { id: 'users' as AdminView, label: 'Users', icon: Users }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 min-h-screen bg-white border-r border-gray-200 fixed left-0 top-0">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-sm text-gray-600 mt-1">{user.full_name || user.email}</p>
          </div>

          <nav className="p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    activeView === item.id
                      ? 'bg-orange-50 text-orange-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </aside>

        <main className="flex-1 ml-64 p-8">
          <div className="max-w-7xl mx-auto">
            {activeView === 'overview' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-8">Dashboard Overview</h2>

                {loadingStats ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                          <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Package className="w-6 h-6 text-blue-600" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Pending Payments</p>
                          <p className="text-3xl font-bold text-gray-900">{stats.pendingPayments}</p>
                        </div>
                        <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <CreditCard className="w-6 h-6 text-yellow-600" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Menu Items</p>
                          <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                          <UtensilsCrossed className="w-6 h-6 text-green-600" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Pending Reservations</p>
                          <p className="text-3xl font-bold text-gray-900">{stats.upcomingReservations}</p>
                        </div>
                        <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <Calendar className="w-6 h-6 text-indigo-600" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Total Users</p>
                          <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                        </div>
                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                          <Users className="w-6 h-6 text-orange-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <button
                      onClick={() => setActiveView('orders')}
                      className="p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors text-left"
                    >
                      <Package className="w-8 h-8 text-orange-500 mb-2" />
                      <p className="font-medium text-gray-900">Manage Orders</p>
                      <p className="text-sm text-gray-600 mt-1">View and update order status</p>
                    </button>

                    <button
                      onClick={() => setActiveView('payments')}
                      className="p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors text-left"
                    >
                      <CreditCard className="w-8 h-8 text-orange-500 mb-2" />
                      <p className="font-medium text-gray-900">Verify Payments</p>
                      <p className="text-sm text-gray-600 mt-1">Review pending bKash payments</p>
                    </button>

                    <button
                      onClick={() => setActiveView('menu')}
                      className="p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors text-left"
                    >
                      <UtensilsCrossed className="w-8 h-8 text-orange-500 mb-2" />
                      <p className="font-medium text-gray-900">Update Menu</p>
                      <p className="text-sm text-gray-600 mt-1">Add or edit menu items</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeView === 'orders' && <OrdersManagement />}
            {activeView === 'payments' && <PaymentsManagement />}
            {activeView === 'menu' && <MenuManagement />}
            {activeView === 'reservations' && <ReservationsManagement />}
            {activeView === 'users' && <UsersManagement />}
          </div>
        </main>
      </div>
    </div>
  );
}
