import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Dashboard from '../components/admin/Dashboard';
import AddClass from '../components/admin/AddClass';
import AddStaff from '../components/admin/AddStaff';
import ManageStaff from '../components/admin/ManageStaff';
import Reports from '../components/admin/Reports';

/**
 * Admin Page component
 * Provides the main navigation and routing structure for admin users.
 */
const Admin = () => {
  return (
    <div className="dashboard" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Global Navbar */}
      <Navbar />

      {/* Main content with Sidebar + Page */}
      <div
        className="dashboard-content"
        style={{
          flexGrow: 1,
          display: 'grid',
          gridTemplateColumns: '250px 1fr',
          gap: 20,
          alignItems: 'start',
          padding: '20px',
          backgroundColor: '#f5f5f5'
        }}
      >
        {/* Sidebar with role-based nav */}
        <Sidebar role="admin" />

        {/* Admin routes rendering */}
        <main style={{ backgroundColor: 'white', padding: 20, borderRadius: 8, boxShadow: '0 4px 8px rgba(0,0,0,0.05)' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="add-class" element={<AddClass />} />
            <Route path="add-staff" element={<AddStaff />} />
            <Route path="manage-staff" element={<ManageStaff />} />
            <Route path="reports" element={<Reports />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Admin;
