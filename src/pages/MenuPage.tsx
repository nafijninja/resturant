import { useEffect, useState } from 'react';
import { Plus, X, Star } from 'lucide-react';
import { supabase, Product, Category } from '../lib/supabase';
import { cart } from '../lib/cart';
import { showToast } from '../lib/toast';
import ProductReviews from '../components/ProductReviews';

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const [categoriesRes, productsRes] = await Promise.all([
      supabase.from('categories').select('*').order('display_order'),
      supabase.from('products').select('*').eq('is_available', true).order('name')
    ]);

    if (categoriesRes.data) setCategories(categoriesRes.data);
    if (productsRes.data) setProducts(productsRes.data);

    setLoading(false);
  };

  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter(p => p.category_id === selectedCategory);

  const handleAddToCart = async (product: Product) => {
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
      console.error('Failed to add to cart:', error);
      showToast('Failed to add to cart', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading menu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Our Menu</h1>
          <p className="page-subtitle">Discover our delicious selection of dishes</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="category-filter">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`category-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            >
              All Items
            </button>
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <p>No products available in this category</p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map(product => (
                <div key={product.id} className="product-card">
                  <div
                    className="product-image-wrapper"
                    onClick={() => setSelectedProduct(product)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img
                      src={product.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
                      alt={product.name}
                      className="product-image"
                    />
                    {product.is_featured && (
                      <span className="product-badge">Featured</span>
                    )}
                  </div>
                  <div className="product-info">
                    <h3
                      className="product-name"
                      onClick={() => setSelectedProduct(product)}
                      style={{ cursor: 'pointer' }}
                    >
                      {product.name}
                    </h3>
                    <p className="product-description">{product.description}</p>
                    <div className="product-footer">
                      <span className="product-price">৳{product.price.toFixed(2)}</span>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="btn-secondary btn-sm"
                          title="View reviews"
                        >
                          <Star size={16} />
                        </button>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="btn-primary btn-sm"
                        >
                          <Plus size={16} />
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedProduct(null)}
              className="modal-close"
            >
              <X size={24} />
            </button>

            <div className="product-detail">
              <img
                src={selectedProduct.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
                alt={selectedProduct.name}
                className="product-detail-image"
              />
              <div className="product-detail-info">
                <h2>{selectedProduct.name}</h2>
                <p className="product-detail-description">{selectedProduct.description}</p>
                <div className="product-detail-price">৳{selectedProduct.price.toFixed(2)}</div>
                <button
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="btn-primary"
                >
                  <Plus size={20} />
                  Add to Cart
                </button>
              </div>
            </div>

            <ProductReviews
              productId={selectedProduct.id}
              productName={selectedProduct.name}
            />
          </div>
        </div>
      )}
    </div>
  );
}
