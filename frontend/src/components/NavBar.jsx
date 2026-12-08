import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// NavBar: Role-based navigation bar using React Router <Link>.
// Hidden when logged out; renders customer or agent links based on the logged-in role.
export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  // Hide the global navbar until a user is signed in.
  if (!token) {
    return null;
  }

  // handleLogout: Clears auth state and redirects the user back to the login route (/).
  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/profile" className="brand-link">
          SwiftParcel
        </Link>
      </div>

      <div className="navbar-links">
        {role === 'customer' && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}
        {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
        <Link to="/profile">Profile</Link>
      </div>

      <div className="navbar-user">
        <span className="user-badge">
          {customer?.name || 'User'} ({role})
        </span>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
