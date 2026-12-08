import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// UserPage: Shared authenticated page (/profile) accessible to both customer and agent roles,
// displaying current user info and role-specific quick actions.
export default function UserPage() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();

  // handleLogout: Clears authentication state and redirects the user back to the login page.
  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="container">
      <div className="card">
        <h2>User Profile</h2>
        <p>
          <strong>Name:</strong> {customer?.name || 'N/A'}
        </p>
        <p>
          <strong>Email:</strong> {customer?.email || 'N/A'}
        </p>
        <p>
          <strong>Role:</strong> <span className="status-pill" style={{ backgroundColor: '#2563eb' }}>{role}</span>
        </p>

        <div className="demo-actions">
          {role === 'customer' && (
            <>
              <Link to="/book" className="btn-primary" style={{ textDecoration: 'none' }}>
                Book a Parcel
              </Link>
              <Link to="/my-parcels" className="btn-secondary" style={{ textDecoration: 'none' }}>
                View My Parcels
              </Link>
            </>
          )}

          {role === 'agent' && (
            <Link to="/agent" className="btn-primary" style={{ textDecoration: 'none' }}>
              Open Agent Panel
            </Link>
          )}

          <button type="button" className="btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
