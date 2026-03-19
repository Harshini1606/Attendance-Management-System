import React from 'react';
import { useAuth } from '../../context/AuthContext';

/**
 * Navbar component
 * Displays branding, user welcome message, and logout button.
 */
const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '15px 0'
        }}
      >
        <div className="navbar-brand" style={{ fontWeight: '700', fontSize: '1.25rem' }}>
          QR Attendance System
        </div>
        <ul className="navbar-nav" style={{ listStyle: 'none', display: 'flex', gap: '20px', margin: 0, padding: 0 }}>
          <li className="nav-item" aria-live="polite" style={{ color: '#4CAF50', fontWeight: '600', alignSelf: 'center' }}>
            Welcome, {user?.name || 'User'} ({user?.role || 'N/A'})
          </li>
          <li className="nav-item">
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', cursor: 'pointer' }}
              aria-label="Logout"
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
