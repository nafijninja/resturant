import { useState, useEffect } from 'react';
import { initTheme } from './lib/theme';
import { initializeDatabase } from './lib/database';
import { DatabaseProvider } from './lib/database/context';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ReservationPage from './pages/ReservationPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import NotFoundPage from './pages/NotFoundPage';

type Page = 'home' | 'menu' | 'cart' | 'checkout' | 'reservation' | 'contact' | 'login' | 'forgot-password' | 'reset-password' | 'admin' | 'profile' | '404';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isDbInitialized, setIsDbInitialized] = useState(false);

  useEffect(() => {
    initTheme();

    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    const type = hashParams.get('type');

    if (accessToken && type === 'recovery') {
      setCurrentPage('reset-password');
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    initializeDatabase()
      .then(() => {
        console.log('Database initialized successfully');
        setIsDbInitialized(true);
      })
      .catch(error => {
        console.error('Failed to initialize database:', error);
        setIsDbInitialized(true);
      });
  }, []);

  if (!isDbInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing application...</p>
        </div>
      </div>
    );
  }

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'menu':
        return <MenuPage />;
      case 'cart':
        return <CartPage onNavigate={handleNavigate} />;
      case 'checkout':
        return <CheckoutPage onNavigate={handleNavigate} />;
      case 'reservation':
        return <ReservationPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage />;
      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;
      case 'forgot-password':
        return <ForgotPasswordPage onNavigate={handleNavigate} />;
      case 'reset-password':
        return <ResetPasswordPage onNavigate={handleNavigate} />;
      case 'profile':
        return <ProfilePage onNavigate={handleNavigate} />;
      case 'admin':
        return <AdminDashboard onNavigate={handleNavigate} />;
      case '404':
        return <NotFoundPage onNavigate={handleNavigate} />;
      default:
        return <NotFoundPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <AuthProvider>
      <DatabaseProvider>
        <div className="app">
          <Header onNavigate={handleNavigate} currentPage={currentPage} />
          <main className="main-content">
            {renderPage()}
          </main>
          <Footer onNavigate={handleNavigate} />
        </div>
      </DatabaseProvider>
    </AuthProvider>
  );
}

export default App;
