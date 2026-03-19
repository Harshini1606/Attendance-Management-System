import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Home page component
 * Admin can register, staff/students only login
 */
const Home = () => {
  const navigate = useNavigate();

  const roles = [
    {
      name: 'Admin',
      icon: '👨‍💼',
      description: 'Manage system, register staffs, view reports',
      loginPath: '/admin-login',
      registerPath: '/admin-register', // Only admin keeps register
      showRegister: true
    },
    {
      name: 'Staff',
      icon: '👨‍🏫',
      description: 'Generate QR codes, enroll students, view attendance',
      loginPath: '/staff-login',
      showRegister: false // No register for staff
    },
    {
      name: 'Student',
      icon: '🎓',
      description: 'Scan QR codes and view attendance history',
      loginPath: '/student-login',
      showRegister: false // No register for students
    }
  ];

  return (
    <main className="home-container" style={{ maxWidth: 900, margin: 'auto', padding: 20 }}>
      <section className="home-card" style={{ textAlign: 'center', padding: 30, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <h1 className="home-title" style={{ fontSize: '2.5rem', color: '#28a745', marginBottom: 10 }}>QR Attendance System</h1>
        <p className="home-subtitle" style={{ fontSize: '1.2rem', color: '#666', marginBottom: 30 }}>
          Welcome to the smart attendance management system
        </p>

        <section className="role-selection" style={{ display: 'flex', justifyContent: 'center', gap: 25, flexWrap: 'wrap' }}>
          {roles.map((role, index) => (
            <article
              key={index}
              className="role-card"
              style={{
                flex: '1 1 250px',
                padding: 20,
                border: '1px solid #e1e5e9',
                borderRadius: 12,
                backgroundColor: 'white',
                boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
              }}
              aria-labelledby={`role-${role.name.toLowerCase()}-title`}
            >
              <div className="role-icon" style={{ fontSize: '3rem', marginBottom: 10 }} aria-hidden="true">
                {role.icon}
              </div>
              <h2 id={`role-${role.name.toLowerCase()}-title`} className="role-name" style={{ marginBottom: 8, color: '#333' }}>
                {role.name}
              </h2>
              <p className="role-description" style={{ color: '#666', marginBottom: 20, minHeight: '3.5rem' }}>
                {role.description}
              </p>

              <div className="auth-buttons" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(role.loginPath)}
                  aria-label={`Login as ${role.name}`}
                  style={{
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
                  Login as {role.name}
                </button>
                
                {/* Show Register button ONLY for Admin */}
                {role.showRegister && (
                  <button
                    className="btn btn-outline"
                    onClick={() => navigate(role.registerPath)}
                    aria-label={`Register as ${role.name}`}
                    style={{
                      padding: '12px 20px',
                      backgroundColor: 'transparent',
                      color: '#28a745',
                      border: '2px solid #28a745',
                      borderRadius: '6px',
                      fontSize: '1rem',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Register as {role.name}
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>

        <footer style={{ marginTop: 30, color: '#666', fontSize: '1rem' }}>
          <p>Select your role to continue</p>
        </footer>
      </section>
    </main>
  );
};

export default Home;