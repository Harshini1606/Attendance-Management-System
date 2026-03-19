import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

/**
 * Student Dashboard component
 * Shows student information, today's attendance, and overall statistics.
 */
const Dashboard = () => {
  const [student, setStudent] = useState({});
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      console.log('🟡 Fetching student dashboard data...');
      
      const response = await studentAPI.get('/dashboard');
      console.log('📊 Dashboard API Response:', response.data);
      
      // Handle different API response formats
      let studentData = {};
      let attendanceData = null;
      let statsData = {};

      if (response.data) {
        // Format 1: Success response with nested data
        if (response.data.success && response.data.data) {
          console.log('✅ Using success.data format');
          studentData = response.data.data.student || {};
          attendanceData = response.data.data.todayAttendance || null;
          statsData = response.data.data.stats || {};
        }
        // Format 2: Direct data object
        else if (response.data.student || response.data.todayAttendance || response.data.stats) {
          console.log('✅ Using direct data format');
          studentData = response.data.student || {};
          attendanceData = response.data.todayAttendance || null;
          statsData = response.data.stats || {};
        }
        // Format 3: Any other format - use the data directly
        else {
          console.log('✅ Using response.data directly');
          studentData = response.data.student || {};
          attendanceData = response.data.todayAttendance || null;
          statsData = response.data.stats || {};
        }
      }

      // Fallback to user context if no data
      if (!studentData.name && user) {
        console.log('🔄 Using user context as fallback');
        studentData = {
          name: user.name || 'Student',
          class: user.class?.name || user.class || 'CSE',
          studentId: user.studentId || 'N/A'
        };
      }

      console.log('📋 Final processed data:', {
        student: studentData,
        todayAttendance: attendanceData,
        stats: statsData
      });

      setStudent(studentData);
      setTodayAttendance(attendanceData);
      setStats(statsData);
      
    } catch (error) {
      console.error('🔴 Error fetching dashboard data:', error);
      // Set fallback data
      setStudent({
        name: user?.name || 'Student',
        class: user?.class?.name || user?.class || 'CSE',
        studentId: user?.studentId || 'N/A'
      });
      setStats({
        totalAttendance: 0,
        presentDays: 0,
        attendancePercentage: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate consistent statistics based on attendance history logic
  const getConsistentStats = () => {
    // Use the stats from API if available
    const baseStats = {
      totalAttendance: stats.totalAttendance || 0,
      presentDays: stats.presentDays || 0,
      attendancePercentage: stats.attendancePercentage || 0
    };

    console.log('📈 Raw stats from API:', baseStats);

    // If percentage seems wrong but we have valid data, recalculate
    if (baseStats.totalAttendance > 0 && baseStats.presentDays > 0) {
      const calculatedPercentage = Math.round((baseStats.presentDays / baseStats.totalAttendance) * 100);
      
      // If the calculated percentage differs significantly from API, use calculated one
      if (Math.abs(calculatedPercentage - baseStats.attendancePercentage) > 10) {
        console.log(`🔄 Correcting percentage: ${baseStats.attendancePercentage}% -> ${calculatedPercentage}%`);
        baseStats.attendancePercentage = calculatedPercentage;
      }
    }

    // If we have 1 total attendance and 1 present day, it should be 100%
    if (baseStats.totalAttendance === 1 && baseStats.presentDays === 1) {
      baseStats.attendancePercentage = 100;
    }

    console.log('📈 Final consistent stats:', baseStats);
    return baseStats;
  };

  // Helper function to get class name safely
  const getClassName = (classData) => {
    if (!classData) return 'CSE';
    
    // If it's a string, return it directly
    if (typeof classData === 'string') return classData;
    
    // If it's an object with name property
    if (classData.name) return classData.name;
    
    // If it's an object with other properties, return a default
    return 'CSE';
  };

  // Helper function to get student ID safely
  const getStudentId = (studentData) => {
    if (!studentData) return 'N/A';
    
    // If studentId is directly on student object
    if (studentData.studentId) return studentData.studentId;
    
    // If student data has _id
    if (studentData._id) return studentData._id;
    
    return 'N/A';
  };

  // Helper function to get student name safely
  const getStudentName = (studentData) => {
    if (!studentData) return 'Student';
    
    if (studentData.name) return studentData.name;
    if (studentData.fullName) return studentData.fullName;
    
    return 'Student';
  };

  const consistentStats = getConsistentStats();

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ marginBottom: 30, color: '#333' }}>Student Dashboard</h1>

      {/* Student Info Card */}
      <div className="card" style={{ marginBottom: 30 }}>
        <h2 style={{ marginBottom: 15 }}>Welcome, {getStudentName(student)}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <strong>Student ID:</strong>
            <span>{getStudentId(student)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <strong>Class:</strong>
            <span>{getClassName(student.class)}</span>
          </div>
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: 20 
      }}>
        {/* Today's Attendance */}
        <div className="card">
          <h3 style={{ marginBottom: 15 }}>Today's Attendance</h3>
          {todayAttendance ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div
                style={{
                  fontSize: '3rem',
                  marginBottom: '10px',
                  color: '#28a745'
                }}
              >
                ✅
              </div>
              <div
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  color: '#28a745',
                  textTransform: 'uppercase'
                }}
              >
                PRESENT
              </div>
              <div style={{ marginTop: '10px', color: '#666', fontSize: '0.9rem' }}>
                Attendance marked for today
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '30px 0', color: '#666' }}>
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📊</div>
              <div style={{ fontSize: '1.1rem', marginBottom: '10px' }}>No attendance marked today</div>
              <div style={{ fontSize: '0.9rem', color: '#999' }}>
                Scan QR codes in class to mark your attendance
              </div>
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Statistics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <span style={{ fontWeight: 'bold' }}>Total Attendance</span>
              <span style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: '#007bff' 
              }}>
                {consistentStats.totalAttendance}
              </span>
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <span style={{ fontWeight: 'bold' }}>Present Days</span>
              <span style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: '#28a745' 
              }}>
                {consistentStats.presentDays}
              </span>
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '15px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <span style={{ fontWeight: 'bold' }}>Attendance %</span>
              <span style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: '#ffc107' 
              }}>
                {consistentStats.attendancePercentage}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="card" style={{ marginTop: 30, textAlign: 'center', padding: '25px' }}>
        <h3 style={{ color: '#333', marginBottom: 15 }}>About Your Dashboard</h3>
        <p style={{ color: '#666', lineHeight: '1.6', margin: 0 }}>
          This dashboard shows your current class information, today's attendance status, and overall attendance statistics. 
          Your attendance will be updated automatically when you scan QR codes in class.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;