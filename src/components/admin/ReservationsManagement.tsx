import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Calendar, CheckCircle, XCircle, Clock, Users } from 'lucide-react';
import { showToast } from '../../lib/toast';

interface Reservation {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  status: string;
  special_requests: string | null;
  created_at: string;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800'
};

export default function ReservationsManagement() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingReservation, setUpdatingReservation] = useState<string | null>(null);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('reservation_date', { ascending: true })
        .order('reservation_time', { ascending: true });

      if (error) throw error;
      setReservations(data || []);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      showToast('Failed to load reservations', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateReservationStatus = async (id: string, newStatus: string) => {
    setUpdatingReservation(id);
    try {
      const { error } = await supabase
        .from('reservations')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      showToast(`Reservation ${newStatus}`, 'success');
      fetchReservations();
    } catch (error) {
      console.error('Error updating reservation:', error);
      showToast('Failed to update reservation', 'error');
    } finally {
      setUpdatingReservation(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const upcomingReservations = reservations.filter(r => {
    const reservationDateTime = new Date(`${r.reservation_date}T${r.reservation_time}`);
    return reservationDateTime >= new Date() && r.status !== 'cancelled';
  });

  const pastReservations = reservations.filter(r => {
    const reservationDateTime = new Date(`${r.reservation_date}T${r.reservation_time}`);
    return reservationDateTime < new Date() || r.status === 'cancelled';
  });

  const renderReservationCard = (reservation: Reservation) => (
    <div key={reservation.id} className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg">{reservation.customer_name}</h3>
          <div className="space-y-1 mt-2 text-sm text-gray-600">
            <p className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {new Date(reservation.reservation_date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {reservation.reservation_time}
            </p>
            <p className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {reservation.guest_count} {reservation.guest_count === 1 ? 'guest' : 'guests'}
            </p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[reservation.status as keyof typeof statusColors]}`}>
          {reservation.status}
        </span>
      </div>

      <div className="border-t border-gray-200 pt-3 mb-3">
        <div className="text-sm text-gray-600 space-y-1">
          <p><span className="font-medium">Email:</span> {reservation.customer_email}</p>
          <p><span className="font-medium">Phone:</span> {reservation.customer_phone}</p>
          {reservation.special_requests && (
            <p><span className="font-medium">Special Requests:</span> {reservation.special_requests}</p>
          )}
          <p className="text-xs text-gray-500">
            Booked on: {new Date(reservation.created_at).toLocaleDateString()} at{' '}
            {new Date(reservation.created_at).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {reservation.status === 'pending' && (
        <div className="flex gap-2 pt-3 border-t border-gray-200">
          <button
            onClick={() => updateReservationStatus(reservation.id, 'confirmed')}
            disabled={updatingReservation === reservation.id}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            Confirm
          </button>
          <button
            onClick={() => updateReservationStatus(reservation.id, 'cancelled')}
            disabled={updatingReservation === reservation.id}
            className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            Cancel
          </button>
          {updatingReservation === reservation.id && (
            <div className="flex items-center">
              <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
      )}

      {reservation.status === 'confirmed' && (
        <div className="flex gap-2 pt-3 border-t border-gray-200">
          <button
            onClick={() => updateReservationStatus(reservation.id, 'completed')}
            disabled={updatingReservation === reservation.id}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Completed
          </button>
          <button
            onClick={() => updateReservationStatus(reservation.id, 'cancelled')}
            disabled={updatingReservation === reservation.id}
            className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            Cancel
          </button>
          {updatingReservation === reservation.id && (
            <div className="flex items-center">
              <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-orange-500" />
          <h2 className="text-2xl font-bold text-gray-900">Reservations Management</h2>
        </div>
        <div className="text-sm text-gray-600">
          Total: <span className="font-semibold">{reservations.length}</span>
        </div>
      </div>

      {reservations.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No reservations found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {upcomingReservations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Upcoming Reservations ({upcomingReservations.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingReservations.map(renderReservationCard)}
              </div>
            </div>
          )}

          {pastReservations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Past Reservations ({pastReservations.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pastReservations.map(renderReservationCard)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
