// src/pages/Login.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = ({ role }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const getRoleDisplayName = () => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'staff': return 'Staff';
      case 'student': return 'Student';
      default: return 'User';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!email.trim() || !password) {
      setMessage('Please enter both email and password');
      setLoading(false);
      return;
    }

    const result = await login(email, password);

    if (result.success) {
      setMessage('Login successful! Redirecting...');
      setTimeout(() => {
        if (result.user?.role === 'admin') {
          navigate('/admin');
        } else if (result.user?.role === 'staff') {
          navigate('/staff');
        } else if (result.user?.role === 'student') {
          navigate('/student');
        } else {
          navigate('/');
        }
      }, 1000);
    } else {
      setMessage(result.message);
    }
    setLoading(false);
  };

  const fillDemoCredentials = () => {
    switch (role) {
      case 'admin':
        setEmail('admin@school.com');
        setPassword('password123');
        break;
      case 'staff':
        setEmail('staff@school.com');
        setPassword('password123');
        break;
      case 'student':
        setEmail('student@school.com');
        setPassword('password123');
        break;
      default:
        setEmail('');
        setPassword('');
    }
  };

  return (
    <main className="auth-container" style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <section className="auth-card" style={{ maxWidth: 400, width: '100%', padding: 30, borderRadius: 12, boxShadow: '0 4px 15px rgba(0,0,0,0.1)', backgroundColor: 'white' }}>
        <h1 style={{ textAlign: 'center', marginBottom: 20, color: '#28a745' }}>{getRoleDisplayName()} Login</h1>

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <button type="button" className="btn btn-outline" onClick={fillDemoCredentials} style={{ fontSize: '0.9em', padding: '8px 16px' }}>
            Fill Demo Credentials
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              aria-required="true"
              autoComplete="username"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              aria-required="true"
              autoComplete="current-password"
            />
          </div>

          {message && (
            <div className={`alert ${message.toLowerCase().includes('successful') ? 'alert-success' : 'alert-error'}`} role="alert" style={{ marginBottom: 20, textAlign: 'center' }}>
              {message}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px 0', fontWeight: '600' }} disabled={loading} aria-disabled={loading} aria-busy={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button type="button" className="auth-link" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: '#28a745', textDecoration: 'underline', cursor: 'pointer', fontSize: '1em' }}>
            ← Back to Home
          </button>
        </div>
      </section>
    </main>
  );
};

export default Login;
