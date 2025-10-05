import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { showToast } from '../lib/toast';
import {
  validateRequired,
  validateEmail,
  validatePhone,
  validateFutureDate,
  validatePositiveNumber
} from '../lib/validation';

interface ReservationPageProps {
  onNavigate: (page: string) => void;
}

export default function ReservationPage({ onNavigate }: ReservationPageProps) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    reservationDate: '',
    reservationTime: '',
    guestCount: '2',
    specialRequests: ''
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

    checkUser();

    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, reservationDate: today }));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validations = [
      validateRequired(formData.customerName, 'Name'),
      validateEmail(formData.customerEmail),
      validatePhone(formData.customerPhone),
      validateFutureDate(formData.reservationDate, 'Reservation date'),
      validateRequired(formData.reservationTime, 'Reservation time'),
      validatePositiveNumber(formData.guestCount, 'Number of guests')
    ];

    const firstError = validations.find(v => !v.isValid);
    if (firstError) {
      showToast(firstError.error || 'Please fill in all required fields', 'error');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('reservations')
        .insert({
          user_id: user?.id || null,
          customer_name: formData.customerName,
          customer_email: formData.customerEmail,
          customer_phone: formData.customerPhone,
          reservation_date: formData.reservationDate,
          reservation_time: formData.reservationTime,
          guest_count: parseInt(formData.guestCount),
          status: 'pending',
          special_requests: formData.specialRequests
        });

      if (error) throw error;

      setSuccess(true);
      showToast('Reservation request submitted successfully!', 'success');

      setFormData({
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        reservationDate: '',
        reservationTime: '',
        guestCount: '2',
        specialRequests: ''
      });
    } catch (error: any) {
      console.error('Error submitting reservation:', error);
      showToast(error.message || 'Failed to submit reservation', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page">
        <section className="section">
          <div className="container">
            <div className="order-success">
              <CheckCircle size={64} className="success-icon" />
              <h2>Reservation Request Submitted!</h2>
              <p>We will contact you shortly to confirm your reservation.</p>
              <div className="order-success-actions">
                <button onClick={() => setSuccess(false)} className="btn-primary">
                  Make Another Reservation
                </button>
                <button onClick={() => onNavigate('home')} className="btn-secondary">
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Table Reservation</h1>
          <p className="page-subtitle">Book your table and enjoy our delicious food</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="reservation-layout">
            <div className="reservation-info">
              <h3>Why Reserve With Us?</h3>
              <div className="info-list">
                <div className="info-item">
                  <Calendar size={24} />
                  <div>
                    <h4>Flexible Booking</h4>
                    <p>Choose your preferred date and time</p>
                  </div>
                </div>
                <div className="info-item">
                  <Clock size={24} />
                  <div>
                    <h4>Quick Confirmation</h4>
                    <p>Get confirmation within minutes</p>
                  </div>
                </div>
                <div className="info-item">
                  <Users size={24} />
                  <div>
                    <h4>Group Bookings</h4>
                    <p>Perfect for any party size</p>
                  </div>
                </div>
              </div>

              <div className="opening-hours">
                <h4>Opening Hours</h4>
                <ul>
                  <li><strong>Monday - Friday:</strong> 11:00 AM - 10:00 PM</li>
                  <li><strong>Saturday:</strong> 10:00 AM - 11:00 PM</li>
                  <li><strong>Sunday:</strong> 10:00 AM - 9:00 PM</li>
                </ul>
              </div>
            </div>

            <div className="reservation-form-wrapper">
              <form onSubmit={handleSubmit} className="reservation-form">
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

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input
                      type="date"
                      name="reservationDate"
                      value={formData.reservationDate}
                      onChange={handleChange}
                      className="form-input"
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Time *</label>
                    <input
                      type="time"
                      name="reservationTime"
                      value={formData.reservationTime}
                      onChange={handleChange}
                      className="form-input"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Number of Guests *</label>
                  <select
                    name="guestCount"
                    value={formData.guestCount}
                    onChange={handleChange}
                    className="form-select"
                    required
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Special Requests</label>
                  <textarea
                    name="specialRequests"
                    value={formData.specialRequests}
                    onChange={handleChange}
                    className="form-textarea"
                    rows={3}
                    placeholder="Any dietary requirements or special occasions..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Reserve Table'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
