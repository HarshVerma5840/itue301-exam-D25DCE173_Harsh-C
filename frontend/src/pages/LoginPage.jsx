import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, authHeaders } from '../api';

// LoginPage: Public entry page (/) supporting customer/agent login and new customer registration via API.
export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  // handleSubmit: Submits login or registration credentials to /api/v1/auth/* and updates AuthContext on login.
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const endpoint = isRegisterMode ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const payload = isRegisterMode
        ? { name, email, password, phone }
        : { email, password };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      if (isRegisterMode) {
        setSuccessMsg('Registration successful! Please sign in with your credentials.');
        setIsRegisterMode(false);
        setPassword('');
      } else {
        login(data.customer, data.token);
        navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>{isRegisterMode ? 'Register Customer' : 'SwiftParcel Login'}</h2>

        {error && <p style={{ color: '#dc2626', fontWeight: 500 }}>{error}</p>}
        {successMsg && <p style={{ color: '#16a34a', fontWeight: 500 }}>{successMsg}</p>}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Harsh Verma"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : isRegisterMode
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>

        <div className="demo-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsRegisterMode((prev) => !prev);
              setError('');
              setSuccessMsg('');
            }}
          >
            {isRegisterMode ? 'Already have an account? Login' : 'New customer? Register'}
          </button>
        </div>
      </div>
    </div>
  );
}
