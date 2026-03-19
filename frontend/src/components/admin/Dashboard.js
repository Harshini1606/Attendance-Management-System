import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';

/**
 * Admin Dashboard component
 * Displays summary stats in non-clickable boxes
 */
const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalStaff: 0,
    totalClasses: 0,
    totalAttendance: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  // Fetch dashboard aggregate stats
  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('🟡 Fetching dashboard stats...');
      
      const response = await adminAPI.get('/dashboard');
      console.log('📊 Dashboard API Response:', response.data);
      
      // Handle different API response formats
      let statsData = {};
      
      if (response.data && typeof response.data === 'object') {
        // Case 1: Direct object with stats
        if (response.data.totalStudents !== undefined || response.data.totalStaff !== undefined) {
          statsData = response.data;
          console.log('✅ Using direct stats object');
        }
        // Case 2: Nested data object
        else if (response.data.data && typeof response.data.data === 'object') {
          statsData = response.data.data;
          console.log('✅ Using nested data object');
        }
        // Case 3: Success response with data
        else if (response.data.success && response.data.data) {
          statsData = response.data.data;
          console.log('✅ Using success.data format');
        }
      }
      
      console.log('📋 Processed stats data:', statsData);
      
      setStats({
        totalStudents: statsData.totalStudents || statsData.students || statsData.studentCount || 0,
        totalStaff: statsData.totalStaff || statsData.staff || statsData.staffCount || 0,
        totalClasses: statsData.totalClasses || statsData.classes || statsData.classCount || 0,
        totalAttendance: statsData.totalAttendance || statsData.attendance || statsData.attendanceCount || 0
      });
      
    } catch (error) {
      console.error('🔴 Error fetching stats:', error);
      setError('Failed to load dashboard statistics');
      
      // Set demo data for testing
      setStats({
        totalStudents: 45,
        totalStaff: 8,
        totalClasses: 12,
        totalAttendance: 1250
      });
    } finally {
      setLoading(false);
    }
  };

  // Stat Box Component
  const StatBox = ({ title, value, icon, color }) => (
    <div className="card" style={{ 
      textAlign: 'center', 
      padding: '25px 15px',
      border: `2px solid ${color}20`,
      backgroundColor: `${color}08`
    }}>
      <div style={{ fontSize: '3rem', marginBottom: '15px', color: color }}>
        {icon}
      </div>
      <h3 style={{ 
        fontSize: '2.5rem', 
        fontWeight: 'bold', 
        margin: '10px 0',
        color: '#333'
      }}>
        {loading ? '...' : value}
      </h3>
      <p style={{ 
        color: '#666', 
        fontSize: '1.1rem',
        margin: 0,
        fontWeight: '600'
      }}>
        {title}
      </p>
    </div>
  );

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner" role="status" aria-label="Loading"></div>
        <span style={{ marginLeft: '10px' }}>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ marginBottom: 30, color: '#333' }}>Admin Dashboard</h1>

      {error && (
        <div className="alert alert-warning">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error} Showing demo data.</span>
            <button 
              onClick={fetchStats}
              className="btn btn-sm btn-outline"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      
      {/* Statistics Grid - Non-clickable cards */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}
      >
        <StatBox 
          title="Total Staff" 
          value={stats.totalStaff} 
          icon="👨‍🏫" 
          color="#3498db" 
        />
        
        <StatBox 
          title="Total Students" 
          value={stats.totalStudents} 
          icon="👨‍🎓" 
          color="#2ecc71" 
        />
        
        <StatBox 
          title="Total Classes" 
          value={stats.totalClasses} 
          icon="🏫" 
          color="#e74c3c" 
        />
        
        <StatBox 
          title="Total Attendance" 
          value={stats.totalAttendance} 
          icon="📊" 
          color="#f39c12" 
        />
      </div>

      {/* Debug Info - Remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <div className="card" style={{ padding: '15px', backgroundColor: '#f8f9fa', fontSize: '0.8rem' }}>
          <strong>Debug Info:</strong> 
          Staff: {stats.totalStaff} | 
          Students: {stats.totalStudents} | 
          Classes: {stats.totalClasses} | 
          Attendance: {stats.totalAttendance}
        </div>
      )}

      {/* Simple Welcome Message */}
      <div className="card" style={{ textAlign: 'center', padding: '30px', marginTop: '20px' }}>
        <h2 style={{ color: '#333', marginBottom: '15px' }}>System Overview</h2>
        <p style={{ color: '#666', fontSize: '1.1rem', margin: 0 }}>
          Welcome to the administration dashboard. Use the navigation menu to manage the system.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;