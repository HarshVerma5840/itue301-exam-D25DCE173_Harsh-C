import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, authHeaders } from '../api';

// BookParcelPage: Protected page (/book) with controlled inputs, live derived charge,
// hub loading from GET /api/v1/hubs, and parcel booking via POST /api/v1/parcels.
export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Derived value computed during render from weightKg and serviceType (not stored in useState).
  const numericWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : '__';

  // Loads operational hubs from the backend API on mount so the user picks a valid originHubId.
  useEffect(() => {
    async function fetchHubs() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/hubs`);
        const data = await response.json();
        if (response.ok) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((hub) => hub.isOperational) || list[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        setError('Unable to load hubs from the server.');
      }
    }

    fetchHubs();
  }, []);

  // handleSubmit: Sends the booking payload to POST /api/v1/parcels and displays the returned trackingId.
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to book parcel.');
      }

      const createdParcel = data.parcel || data;
      setBookedTrackingId(createdParcel.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.message || 'Error booking parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Book a Parcel</h2>

        {error && <p style={{ color: '#dc2626', fontWeight: 500 }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              {hubs.length === 0 && <option value="">Loading hubs...</option>}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city} - {hub.pincode})
                  {!hub.isOperational ? ' [Inactive]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Vadodara"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="e.g. 2"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="charge-preview">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>

        {bookedTrackingId && (
          <p style={{ marginTop: '1rem', color: '#16a34a', fontWeight: 600 }}>
            Parcel booked successfully! Tracking ID: {bookedTrackingId}
          </p>
        )}
      </div>
    </div>
  );
}
