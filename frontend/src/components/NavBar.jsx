import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// NavBar: Top navigation bar using React Router <Link> for client-side navigation without page reloads.
export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  // handleLogout: Clears auth state and redirects the user back to the login route (/).
  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          SwiftParcel
        </Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Login</Link>
        <Link to="/book">Book Parcel</Link>
        <Link to="/my-parcels">My Parcels</Link>
        <Link to="/agent">Agent Panel</Link>
      </div>
      <div className="navbar-user">
        {token ? (
          <>
            <span className="user-badge">
              {customer?.name || 'User'} ({role})
            </span>
            <button type="button" className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <span className="user-guest">Not signed in</span>
        )}
      </div>
    </nav>
  );
}
