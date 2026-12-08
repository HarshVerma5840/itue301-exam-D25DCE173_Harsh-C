import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, authHeaders } from '../api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

// MyParcelsPage: Protected page (/my-parcels) that fetches the customer's parcels from the API,
// supports client-side status filtering, and cancels booked parcels via PATCH.
export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Fetches the logged-in customer's parcels on mount and handles 401 unauthorized responses.
  useEffect(() => {
    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/parcels/my`, {
          headers: authHeaders(token),
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load parcels');
        }

        const data = await response.json();
        setParcels(data.parcels || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchMyParcels();
  }, [token, logout, navigate]);

  // handleCancel: Finds the parcel by trackingId, calls PATCH /api/v1/parcels/:id/cancel,
  // and updates only that parcel in state from the server response (no full re-fetch).
  async function handleCancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/parcels/${target._id}/cancel`,
        {
          method: 'PATCH',
          headers: authHeaders(token),
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Could not cancel parcel.');
      }

      const updatedParcel = data.parcel || data;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === updatedParcel._id ? updatedParcel : parcel
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to cancel parcel.');
    }
  }

  // Derived filtered list computed at render time from the full parcels array in state.
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <h2>My Parcels</h2>
        <div className="form-group" style={{ marginBottom: 0, minWidth: '200px' }}>
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {!loading && error && (
        <p style={{ color: '#dc2626', fontWeight: 500 }}>{error}</p>
      )}
      {!loading && !error && filteredParcels.length === 0 && (
        <p>No parcels found for the selected filter.</p>
      )}

      <div className="parcel-grid">
        {!loading &&
          !error &&
          filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
      </div>
    </div>
  );
}
