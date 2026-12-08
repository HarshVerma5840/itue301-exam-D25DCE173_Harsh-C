import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, authHeaders } from '../api';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

// AgentPanel: Lazy-loaded, agent-only page (/agent) for advancing parcel statuses
// and toggling hub operational availability via the Express API.
export default function AgentPanel() {
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Loads all parcels and hubs from the backend when the agent opens /agent.
  useEffect(() => {
    async function loadAgentData() {
      setLoading(true);
      setError('');

      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/parcels`, { headers: authHeaders(token) }),
          fetch(`${API_BASE_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!parcelsRes.ok) {
          throw new Error(parcelsData.message || 'Failed to load parcels.');
        }

        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch (err) {
        setError(err.message || 'Unable to load agent tools.');
      } finally {
        setLoading(false);
      }
    }

    loadAgentData();
  }, [token, logout, navigate]);

  // handleAdvanceStatus: Calls PATCH /api/v1/parcels/:id/status to move a parcel one step forward.
  async function handleAdvanceStatus(parcelId, nextStatus) {
    setError('');
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/parcels/${parcelId}/status`,
        {
          method: 'PATCH',
          headers: authHeaders(token),
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update parcel status.');
      }

      const updated = data.parcel || data;
      setParcels((prev) =>
        prev.map((p) => (p._id === updated._id ? { ...p, status: updated.status } : p))
      );
    } catch (err) {
      setError(err.message || 'Could not advance status.');
    }
  }

  // handleToggleHub: Calls PATCH /api/v1/hubs/:id to toggle isOperational and invalidate hub cache.
  async function handleToggleHub(hubId) {
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: authHeaders(token),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to toggle hub.');
      }

      const updatedHub = data.hub || data;
      setHubs((prev) =>
        prev.map((h) => (h._id === updatedHub._id ? updatedHub : h))
      );
    } catch (err) {
      setError(err.message || 'Could not toggle hub.');
    }
  }

  return (
    <div className="container">
      <h2>Delivery Agent Panel</h2>
      {error && <p style={{ color: '#dc2626', fontWeight: 500 }}>{error}</p>}
      {loading && <p>Loading agent tools...</p>}

      {!loading && (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3>Hub Operational Controls</h3>
            {hubs.map((hub) => (
              <div
                key={hub._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.6rem 0',
                  borderBottom: '1px solid #e2e8f0',
                  gap: '1rem',
                }}
              >
                <div>
                  <strong>{hub.name}</strong> ({hub.city} - {hub.pincode}){' '}
                  <span
                    className="status-pill"
                    style={{
                      backgroundColor: hub.isOperational ? '#16a34a' : '#6b7280',
                      marginLeft: '0.5rem',
                    }}
                  >
                    {hub.isOperational ? 'Operational' : 'Inactive'}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleToggleHub(hub._id)}
                >
                  Toggle Status
                </button>
              </div>
            ))}
          </div>

          <div className="card">
            <h3>Parcel Status Updates</h3>
            {parcels.length === 0 ? (
              <p>No parcels booked yet.</p>
            ) : (
              parcels.map((parcel) => {
                const nextStatus = NEXT_STATUS[parcel.status];
                return (
                  <div
                    key={parcel._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem 0',
                      borderBottom: '1px solid #e2e8f0',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <strong>{parcel.trackingId}</strong> — {parcel.destinationCity} ({parcel.weightKg} kg, ₹{parcel.charge})
                      <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                        Customer: {parcel.customerId?.name || 'Customer'} | Status:{' '}
                        <strong>{parcel.status}</strong>
                      </div>
                    </div>
                    {nextStatus ? (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleAdvanceStatus(parcel._id, nextStatus)}
                      >
                        Move to {nextStatus}
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        Final state ({parcel.status})
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
