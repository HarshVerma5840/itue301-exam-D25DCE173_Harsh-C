import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// AuthProvider: Global context provider that stores { customer, token, role } in state
// and exposes login() and logout() helpers to all child components.
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // login: Updates global auth state when a user signs in with their profile and JWT token.
  function login(customerData, authToken) {
    setCustomer(customerData);
    setToken(authToken);
    setRole(customerData?.role || 'customer');
  }

  // logout: Clears customer, token, and role from global state to sign the user out.
  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// useAuth: Custom hook that gives any component direct access to AuthContext values.
export function useAuth() {
  return useContext(AuthContext);
}
