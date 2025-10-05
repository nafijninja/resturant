import { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, Sun, Moon, User, LogOut, Shield } from 'lucide-react';
import { cart } from '../lib/cart';
import { toggleTheme, getTheme } from '../lib/theme';
import { supabase } from '../lib/supabase';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isDark, setIsDark] = useState(getTheme() === 'dark');
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>('customer');

  useEffect(() => {
    const loadCartCount = async () => {
      const count = await cart.getCount();
      setCartCount(count);
    };
    loadCartCount();

    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);

      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .maybeSingle();

        setUserRole(profile?.role || 'customer');
      }
    };
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user || null);

      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .maybeSingle();

        setUserRole(profile?.role || 'customer');
      } else {
        setUserRole('customer');
      }

      if (event === 'SIGNED_IN') {
        await cart.syncLocalCartToServer();
        loadCartCount();
      }
    });

    const handleCartUpdate = async () => {
      const count = await cart.getCount();
      setCartCount(count);
    };
    window.addEventListener('cartUpdated', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleThemeToggle = () => {
    const newTheme = toggleTheme();
    setIsDark(newTheme === 'dark');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onNavigate('home');
  };

  const navItems = [
    { name: 'Home', page: 'home' },
    { name: 'Menu', page: 'menu' },
    { name: 'Reservation', page: 'reservation' },
    { name: 'Contact', page: 'contact' },
  ];

  if (userRole === 'admin') {
    navItems.push({ name: 'Admin', page: 'admin' });
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <button onClick={() => onNavigate('home')} className="logo">
            Delicious
          </button>

          <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
            {navItems.map(item => (
              <button
                key={item.page}
                onClick={() => {
                  onNavigate(item.page);
                  setMenuOpen(false);
                }}
                className={`nav-link ${currentPage === item.page ? 'active' : ''}`}
              >
                {item.name}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button onClick={handleThemeToggle} className="icon-btn" title="Toggle theme">
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {user ? (
              <>
                {userRole === 'admin' && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="icon-btn"
                    title="Admin Dashboard"
                  >
                    <Shield size={20} />
                  </button>
                )}
                <button onClick={() => onNavigate('profile')} className="icon-btn" title="Profile">
                  <User size={20} />
                </button>
                <button onClick={handleLogout} className="icon-btn" title="Logout">
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <button onClick={() => onNavigate('login')} className="btn-primary btn-sm">
                Login
              </button>
            )}

            <button onClick={() => onNavigate('cart')} className="icon-btn cart-btn">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="icon-btn mobile-menu-btn"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
