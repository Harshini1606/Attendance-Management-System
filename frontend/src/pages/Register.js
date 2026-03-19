import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';

const Register = ({ role }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // RESTRICT ACCESS: Only allow admin registration
  if (role !== 'admin') {
    return (
      <main className="auth-container" style={{ minHeight: '100vh', padding: 20 }}>
        <section className="auth-card" style={{ maxWidth: 400, margin: 'auto', background: 'white', padding: 30, borderRadius: 12, boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
          <h1 className="auth-title" style={{ textAlign: 'center', marginBottom: 20, color: '#dc3545' }}>
            Registration Disabled
          </h1>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <p style={{ color: '#666', marginBottom: 20 }}>
              Staff and student registration is not available to the public. 
              Please contact your administrator to create an account.
            </p>
            <button
              onClick={() => navigate(`/${role}-login`)}
              className="btn btn-primary"
              style={{ 
                width: '100%', 
                marginBottom: 10,
                padding: '12px 20px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '1rem',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Go to {role.charAt(0).toUpperCase() + role.slice(1)} Login
            </button>
          </div>
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button
              type="button"
              className="auth-link"
              onClick={() => navigate('/')}
              style={{ cursor: 'pointer', fontSize: '1em', background: 'none', border: 'none', color: '#28a745', textDecoration: 'underline' }}
            >
              ← Back to Home
            </button>
          </div>
        </section>
      </main>
    );
  }

  const getRoleDisplayName = () => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'staff': return 'Staff';
      case 'student': return 'Student';
      default: return 'User';
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!formData.name.trim()) {
      setMessage('Admin name is required');
      setLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setMessage('Email is required');
      setLoading(false);
      return;
    }
    if (!formData.password) {
      setMessage('Password is required');
      setLoading(false);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const registrationData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role
      };

      const response = await authAPI.post('/register', registrationData);

      if (response.data.status === 'success') {
        // Redirect immediately to login page for admin
        navigate('/admin-login');
      } else {
        setMessage(response.data.message || 'Registration failed');
      }
    } catch (error) {
      if (error.response?.data) {
        setMessage(error.response.data.message || 'Registration failed');
      } else if (error.request) {
        setMessage('Cannot connect to server. Please check if backend is running.');
      } else {
        setMessage('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-container" style={{ minHeight: '100vh', padding: 20 }}>
      <section className="auth-card" style={{ maxWidth: 400, margin: 'auto', background: 'white', padding: 30, borderRadius: 12, boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
        <h1 className="auth-title" style={{ textAlign: 'center', marginBottom: 20, color: '#28a745' }}>
          Register as {getRoleDisplayName()}
        </h1>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="name" className="form-label">Admin Name *</label>
            <input
              id="name"
              type="text"
              className="form-control"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter admin full name"
              required
              aria-required="true"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="email" className="form-label">Email *</label>
            <input
              id="email"
              type="email"
              className="form-control"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              required
              aria-required="true"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="password" className="form-label">Password *</label>
            <input
              id="password"
              type="password"
              className="form-control"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
              aria-required="true"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="confirmPassword" className="form-label">Confirm Password *</label>
            <input
              id="confirmPassword"
              type="password"
              className="form-control"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              aria-required="true"
            />
          </div>

          {message && (
            <div
              className={`alert ${message.toLowerCase().includes('success') ? 'alert-success' : 'alert-error'}`}
              role="alert"
              style={{ marginBottom: 20, textAlign: 'center' }}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            aria-disabled={loading}
            style={{ width: '100%', marginTop: 10, fontWeight: '600' }}
          >
            {loading ? 'Registering...' : `Register as ${getRoleDisplayName()}`}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button
            type="button"
            className="auth-link"
            onClick={() => navigate('/')}
            style={{ cursor: 'pointer', fontSize: '1em', background: 'none', border: 'none', color: '#28a745', textDecoration: 'underline' }}
          >
            ← Back to Home
          </button>
        </div>
      </section>
    </main>
  );
};

export default Register;