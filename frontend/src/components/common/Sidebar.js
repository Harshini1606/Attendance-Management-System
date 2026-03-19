import React from 'react';
import { Link, useLocation } from 'react-router-dom';

/**
 * Sidebar navigation component, shows role-based navigation links.
 * @param {string} role - The user role ('admin', 'staff', or 'student')
 */
const Sidebar = ({ role }) => {
  const location = useLocation();

  // Define navigation links by role
  const adminLinks = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/add-class', label: 'Add Class', icon: '🏫' },
    { path: '/admin/add-staff', label: 'Add Staff', icon: '👨‍🏫' },
    { path: '/admin/manage-staff', label: 'View Staffs', icon: '👥' },
    { path: '/admin/reports', label: 'Reports', icon: '📈' }
  ];

  const staffLinks = [
    { path: '/staff', label: 'Dashboard', icon: '📊' },
    { path: '/staff/enroll-student', label: 'Enroll Student', icon: '🎓' },
    { path: '/staff/generate-qr', label: 'Generate QR', icon: '🔲' },
    { path: '/staff/attendance-report', label: 'Attendance Report', icon: '📋' },
    { path: '/staff/students', label: 'View Students', icon: '👥' }
  ];

  const studentLinks = [
    { path: '/student', label: 'Dashboard', icon: '📊' },
    { path: '/student/scan-qr', label: 'Scan QR', icon: '📱' },
    { path: '/student/attendance-history', label: 'Attendance History', icon: '📋' }
  ];

  const links = role === 'admin' ? adminLinks 
                : role === 'staff' ? staffLinks 
                : studentLinks;

  return (
    <nav 
      aria-label="Main navigation sidebar"
      style={{
        width: 250,
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 15,
        boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
        height: 'fit-content',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      }}
    >
      <h3 
        style={{ 
          marginBottom: 20,
          color: '#333',
          textAlign: 'center',
          paddingBottom: 15,
          borderBottom: '2px solid #f0f0f0' 
        }}
      >
        Navigation
      </h3>
      <ul style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
        {links.map(({ path, label, icon }) => {
          const isActive = location.pathname === path;
          return (
            <li key={path} style={{ marginBottom: 10 }}>
              <Link
                to={path}
                aria-current={isActive ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '12px 15px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  color: isActive ? 'white' : '#333',
                  backgroundColor: isActive ? '#4CAF50' : 'transparent',
                  transition: 'background-color 0.3s ease, color 0.3s ease',
                  fontWeight: isActive ? '600' : '400',
                  fontSize: '1rem',
                  userSelect: 'none'
                }}
              >
                <span style={{ marginRight: 10, fontSize: '1.2em' }}>{icon}</span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Sidebar;
