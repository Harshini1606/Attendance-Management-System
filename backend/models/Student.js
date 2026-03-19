import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Dashboard from '../components/student/Dashboard';
import ScanQR from '../components/student/ScanQR';
import AttendanceHistory from '../components/student/AttendanceHistory';
import '../../styles/Student.css';

const Student = () => {
  return (
    <div className="student-dashboard green-theme">
      <Navbar />
      <div className="student-dashboard-content">
        <Sidebar role="student" />
        <main className="student-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scan-qr" element={<ScanQR />} />
            <Route path="/attendance-history" element={<AttendanceHistory />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Student;
