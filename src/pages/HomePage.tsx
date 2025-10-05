import { useEffect, useState } from 'react';
import { ChefHat, Clock, Award, Star, ShoppingCart } from 'lucide-react';
import { supabase, Product } from '../lib/supabase';
import { cart } from '../lib/cart';
import { showToast } from '../lib/toast';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('is_featured', true)
      .eq('is_available', true)
      .limit(6);

    if (data) setFeaturedProducts(data);
  };

  const handleBuyNow = async (product: Product) => {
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
      onNavigate('cart');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      showToast('Failed to add to cart', 'error');
    }
  };

  const features = [
    {
      icon: <ChefHat size={40} />,
      title: 'Expert Chefs',
      description: 'Our experienced chefs create culinary masterpieces'
    },
    {
      icon: <Clock size={40} />,
      title: 'Fast Service',
      description: 'Quick delivery without compromising quality'
    },
    {
      icon: <Award size={40} />,
      title: 'Quality Food',
      description: 'Fresh ingredients and authentic flavors'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      rating: 5,
      text: 'Absolutely amazing food! The flavors are incredible and the service is top-notch.',
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      name: 'Michael Chen',
      rating: 5,
      text: 'Best restaurant in town! The ambiance and food quality are unmatched.',
      image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      name: 'Emily Davis',
      rating: 5,
      text: 'Every dish is a work of art. Highly recommend the main courses!',
      image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150'
    }
  ];

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Welcome to Delicious</h1>
          <p className="hero-subtitle">Experience authentic flavors crafted with passion</p>
          <div className="hero-buttons">
            <button onClick={() => onNavigate('menu')} className="btn-primary btn-lg">
              View Menu
            </button>
            <button onClick={() => onNavigate('reservation')} className="btn-secondary btn-lg">
              Book a Table
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose Us</h2>
            <p className="section-subtitle">We provide the best dining experience</p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-text">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="section bg-secondary">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Featured Dishes</h2>
              <p className="section-subtitle">Try our chef's special recommendations</p>
            </div>

            <div className="products-grid">
              {featuredProducts.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-image-wrapper">
                    <img
                      src={product.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
                      alt={product.name}
                      className="product-image"
                    />
                    <span className="product-badge">Featured</span>
                  </div>
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    <div className="product-footer">
                      <span className="product-price">৳{product.price.toFixed(2)}</span>
                      <button
                        onClick={() => handleBuyNow(product)}
                        className="btn-primary btn-sm"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        <ShoppingCart size={16} />
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-8">
              <button onClick={() => onNavigate('menu')} className="btn-primary">
                View All Menu
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">Read reviews from our happy customers</p>
          </div>

          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="testimonial-header">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="testimonial-avatar"
                  />
                  <div>
                    <h4 className="testimonial-name">{testimonial.name}</h4>
                    <div className="testimonial-rating">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} size={16} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="testimonial-text">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
