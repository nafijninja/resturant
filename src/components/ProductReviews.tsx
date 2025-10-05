import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { showToast } from '../lib/toast';

interface Review {
  id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
  };
}

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

export default function ProductReviews({ productId, productName }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    loadReviews();
    checkUser();
  }, [productId]);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user || null);

    if (session?.user) {
      const { data } = await supabase
        .from('reviews')
        .select('id')
        .eq('product_id', productId)
        .eq('user_id', session.user.id)
        .maybeSingle();

      setHasReviewed(!!data);
    }
  };

  const loadReviews = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles:user_id (
          full_name
        )
      `)
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to load reviews:', error);
    } else {
      setReviews(data || []);
    }

    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('Please login to submit a review', 'error');
      return;
    }

    if (hasReviewed) {
      showToast('You have already reviewed this product', 'error');
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from('reviews')
      .insert({
        product_id: productId,
        user_id: user.id,
        rating,
        comment: comment.trim() || null
      });

    setSubmitting(false);

    if (error) {
      console.error('Failed to submit review:', error);
      showToast('Failed to submit review', 'error');
    } else {
      showToast('Review submitted successfully', 'success');
      setShowForm(false);
      setComment('');
      setRating(5);
      setHasReviewed(true);
      loadReviews();
    }
  };

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="reviews-section">
      <div className="reviews-header">
        <h3 className="reviews-title">Customer Reviews</h3>
        {reviews.length > 0 && (
          <div className="reviews-summary">
            <div className="stars">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  size={18}
                  fill={star <= Math.round(averageRating) ? 'currentColor' : 'none'}
                />
              ))}
            </div>
            <span className="reviews-count">
              {averageRating.toFixed(1)} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        )}
      </div>

      {user && !hasReviewed && (
        <div className="review-form-container">
          {!showForm ? (
            <button onClick={() => setShowForm(true)} className="btn-secondary btn-sm">
              Write a Review
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="review-form">
              <div className="form-group">
                <label>Your Rating</label>
                <div className="rating-input">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="star-btn"
                    >
                      <Star
                        size={24}
                        fill={star <= rating ? 'currentColor' : 'none'}
                        color={star <= rating ? '#fbbf24' : '#d1d5db'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Your Review (Optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this dish..."
                  rows={4}
                  maxLength={500}
                />
              </div>

              <div className="form-actions">
                <button type="submit" disabled={submitting} className="btn-primary btn-sm">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary btn-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="empty-state">
          <p>No reviews yet. Be the first to review {productName}!</p>
        </div>
      ) : (
        <div className="reviews-list">
          {reviews.map(review => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div className="review-author">
                  {review.profiles?.full_name || 'Anonymous'}
                </div>
                <div className="review-rating">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      size={14}
                      fill={star <= review.rating ? 'currentColor' : 'none'}
                      color="#fbbf24"
                    />
                  ))}
                </div>
              </div>
              {review.comment && (
                <p className="review-comment">{review.comment}</p>
              )}
              <div className="review-date">
                {new Date(review.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
