import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Dashboard from '../components/staff/Dashboard';
import EnrollStudent from '../components/staff/EnrollStudent';
import GenerateQR from '../components/staff/GenerateQR';
import AttendanceReport from '../components/staff/AttendanceReport';
import ViewStudents from '../components/staff/ViewStudents';

/**
 * Staff Page component
 * Sets up the layout and routing for staff user functionalities.
 */
const Staff = () => {
  return (
    <div className="dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <Navbar />

      {/* Main content area with grid layout */}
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
        {/* Sidebar with staff navigation links */}
        <Sidebar role="staff" />

        {/* Routed content */}
        <main style={{ backgroundColor: 'white', padding: 20, borderRadius: 8, boxShadow: '0 4px 8px rgba(0,0,0,0.05)' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="enroll-student" element={<EnrollStudent />} />
            <Route path="generate-qr" element={<GenerateQR />} />
            <Route path="attendance-report" element={<AttendanceReport />} />
            <Route path="students" element={<ViewStudents />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Staff;
