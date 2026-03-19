import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Dashboard from '../components/student/Dashboard';
import ScanQR from '../components/student/ScanQR';
import AttendanceHistory from '../components/student/AttendanceHistory';

/**
 * Student Page component
 * Provides layout and routing for student user views and features.
 */
const Student = () => {
  return (
    <div className="dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <Navbar />

      {/* Main content area with sidebar and page content */}
      <div
        className="dashboard-content"
        style={{
          flexGrow: 1,
          display: 'grid',
          gridTemplateColumns: '250px 1fr',
          gap: 20,
          alignItems: 'start',
          padding: 20,
          backgroundColor: '#f5f5f5'
        }}
      >
        {/* Sidebar nav for students */}
        <Sidebar role="student" />

        {/* Routed student views */}
        <main style={{ backgroundColor: 'white', padding: 20, borderRadius: 8, boxShadow: '0 4px 8px rgba(0,0,0,0.05)' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="scan-qr" element={<ScanQR />} />
            <Route path="attendance-history" element={<AttendanceHistory />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Student;
