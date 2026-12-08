import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// LoginPage: Public entry page (/) where users sign in as a customer or delivery agent.
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // handleSubmit: Handles form submission and signs in as a customer (API wiring added in Task 3).
  function handleSubmit(e) {
    e.preventDefault();
    login(
      { name: email.split('@')[0] || 'Customer', email, role: 'customer' },
      'demo-customer-token'
    );
    navigate('/my-parcels');
  }

  // handleDemoLogin: Quick helper to test protected customer or agent routes during Task 1.
  function handleDemoLogin(selectedRole) {
    login(
      {
        name: selectedRole === 'agent' ? 'Agent Harsh' : 'Customer Harsh',
        email: `${selectedRole}@swiftparcel.in`,
        role: selectedRole,
      },
      `demo-${selectedRole}-token`
    );
    navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels');
  }

  return (
    <div className="container">
      <div className="card">
        <h2>SwiftParcel Login</h2>
        <form onSubmit={handleSubmit}>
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

          <button type="submit" className="btn-primary">
            Sign In
          </button>
        </form>

        <div className="demo-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleDemoLogin('customer')}
          >
            Demo Customer Login
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleDemoLogin('agent')}
          >
            Demo Agent Login
          </button>
        </div>
      </div>
    </div>
  );
}
