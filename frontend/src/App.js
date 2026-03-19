// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register'; // Keep for admin
import Admin from './pages/Admin';
import Staff from './pages/Staff';
import Student from './pages/Student';
import Loading from './components/common/Loading';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Login Routes - ALL ROLES */}
        <Route path="/admin-login" element={<Login role="admin" />} />
        <Route path="/staff-login" element={<Login role="staff" />} />
        <Route path="/student-login" element={<Login role="student" />} />

        {/* Register Routes - ADMIN ONLY */}
        <Route path="/admin-register" element={<Register role="admin" />} />
        {/* Remove staff and student register routes */}
        {/* <Route path="/staff-register" element={<Register role="staff" />} /> */}
        {/* <Route path="/student-register" element={<Register role="student" />} /> */}

        {/* Protected routes */}
        <Route path="/admin/*" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/admin-login" replace />} />
        <Route path="/staff/*" element={user?.role === 'staff' ? <Staff /> : <Navigate to="/staff-login" replace />} />
        <Route path="/student/*" element={user?.role === 'student' ? <Student /> : <Navigate to="/student-login" replace />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;