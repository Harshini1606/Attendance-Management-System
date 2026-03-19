import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../utils/api';

/**
 * Staff Dashboard component
 * Displays key statistics for staff users.
 */
const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalSubjects: 0,
    totalClasses: 0,
    todayAttendance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await staffAPI.get('/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner" role="status" aria-label="Loading dashboard statistics">
        <div className="spinner" aria-hidden="true"></div>
      </div>
    );
  }

  return (
    <main>
      <h1 style={{ marginBottom: 30, color: '#333' }}>Staff Dashboard</h1>

      <section
        className="stats-grid"
        role="list"
        aria-label="Dashboard statistics"
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: 20,
          marginBottom: 40 
        }}
      >
        <article 
          className="stat-card card" 
          role="listitem" 
          style={{ 
            textAlign: 'center',
            padding: '25px 15px'
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>👨‍🎓</div>
          <div className="stat-number" style={{ fontSize: '2em', fontWeight: 'bold', color: '#28a745' }}>
            {stats.totalStudents}
          </div>
          <div className="stat-label" style={{ fontWeight: '600', color: '#666' }}>
            Total Students
          </div>
        </article>

        <article 
          className="stat-card card" 
          role="listitem" 
          style={{ 
            textAlign: 'center',
            padding: '25px 15px'
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📚</div>
          <div className="stat-number" style={{ fontSize: '2em', fontWeight: 'bold', color: '#17a2b8' }}>
            {stats.totalSubjects}
          </div>
          <div className="stat-label" style={{ fontWeight: '600', color: '#666' }}>
            Total Subjects
          </div>
        </article>

        <article 
          className="stat-card card" 
          role="listitem" 
          style={{ 
            textAlign: 'center',
            padding: '25px 15px'
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🏫</div>
          <div className="stat-number" style={{ fontSize: '2em', fontWeight: 'bold', color: '#ffc107' }}>
            {stats.totalClasses}
          </div>
          <div className="stat-label" style={{ fontWeight: '600', color: '#666' }}>
            Total Classes
          </div>
        </article>

        <article 
          className="stat-card card" 
          role="listitem" 
          style={{ 
            textAlign: 'center',
            padding: '25px 15px'
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📊</div>
          <div className="stat-number" style={{ fontSize: '2em', fontWeight: 'bold', color: '#007bff' }}>
            {stats.todayAttendance}
          </div>
          <div className="stat-label" style={{ fontWeight: '600', color: '#666' }}>
            Today's Attendance
          </div>
        </article>
      </section>

      {/* Welcome Message Section */}
      <section className="card" aria-label="Welcome message" style={{ textAlign: 'center', padding: '30px' }}>
        <h2 style={{ marginBottom: 15, color: '#333' }}>Welcome to Staff Dashboard</h2>
        <p style={{ color: '#666', fontSize: '1.1rem', margin: 0, lineHeight: '1.6' }}>
          Use the navigation menu to manage your classes, take attendance, and view reports.
        </p>
      </section>
    </main>
  );
};

export default Dashboard;