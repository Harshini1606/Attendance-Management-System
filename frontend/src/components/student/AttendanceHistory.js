import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

/**
 * AttendanceHistory component for students to view their attendance records.
 */
const AttendanceHistory = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchAttendanceHistory();
  }, [user]); // Add user as dependency

  const fetchAttendanceHistory = async () => {
    // Check permissions first
    if (!user) {
      setError('Please log in to view attendance history');
      return;
    }

    if (user.role !== 'student') {
      setError('Access denied: Only students can view attendance history');
      return;
    }

    // Check if student account is active
    if (user.status && user.status !== 'active') {
      setError('Your account is inactive. Please contact administrator.');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      console.log('🟡 Fetching student attendance history for student:', user.id || user._id);
      
      let response;
      
      // Use the CORRECT endpoint that matches your backend route
      try {
        response = await studentAPI.get('/attendance-history');
        console.log('✅ Successfully fetched from /attendance-history');
      } catch (firstError) {
        console.log('❌ /attendance-history failed, trying fallback endpoints...', firstError.message);
        
        // Try fallback endpoints (keep these as backup)
        try {
          response = await studentAPI.get('/attendance/history');
          console.log('✅ Successfully fetched from /attendance/history');
        } catch (secondError) {
          try {
            response = await studentAPI.get('/attendance/my-attendance');
            console.log('✅ Successfully fetched from /attendance/my-attendance');
          } catch (thirdError) {
            response = await studentAPI.get('/attendance');
            console.log('✅ Successfully fetched from /attendance');
          }
        }
      }
      
      console.log('📊 Student Attendance API Response:', response);
      
      // Handle different API response structures
      let attendanceData = [];
      
      if (Array.isArray(response.data)) {
        attendanceData = response.data;
        console.log(`✅ Found ${attendanceData.length} attendance records in array response`);
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        attendanceData = response.data.data;
        console.log(`✅ Found ${attendanceData.length} attendance records in success.data array`);
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        attendanceData = response.data.data;
        console.log(`✅ Found ${attendanceData.length} attendance records in data array`);
      } else if (response.data?.attendance && Array.isArray(response.data.attendance)) {
        attendanceData = response.data.attendance;
        console.log(`✅ Found ${attendanceData.length} attendance records in attendance array`);
      } else if (response.data?.records && Array.isArray(response.data.records)) {
        attendanceData = response.data.records;
        console.log(`✅ Found ${attendanceData.length} attendance records in records array`);
      } else if (response.data && typeof response.data === 'object') {
        // Handle single object or other structures
        attendanceData = [response.data];
        console.log(`✅ Found single attendance record`);
      } else {
        console.warn('⚠️ Unexpected API response format:', response.data);
        attendanceData = [];
      }
      
      console.log('📋 Processed student attendance data:', attendanceData);
      
      // Filter out null/undefined records
      const filteredAttendance = (attendanceData || []).filter(record => 
        record && (record._id || record.id || record.date || record.subject)
      );
      
      setAttendance(filteredAttendance);
      
      if (filteredAttendance.length === 0) {
        console.log('ℹ️ No valid attendance records found after filtering');
      }
      
    } catch (error) {
      console.error('🔴 Error fetching attendance history:', error);
      
      let errorMessage = 'Failed to load attendance history';
      
      if (error.response) {
        // Server responded with error status
        console.error('📡 Response status:', error.response.status);
        console.error('📡 Response data:', error.response.data);
        
        if (error.response.status === 401) {
          errorMessage = 'Session expired. Please log in again.';
        } else if (error.response.status === 403) {
          errorMessage = 'Access denied. You are not enrolled in any class. Please contact your administrator to get enrolled in a class.';
        } else if (error.response.status === 404) {
          // 404 means no records found - this is normal for new students
          console.log('ℹ️ No attendance records found for this student (404)');
          setAttendance([]);
          setError(''); // Clear error since 404 is not really an error
          setLoading(false);
          return;
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.request) {
        // Request was made but no response received
        console.error('📡 No response received:', error.request);
        errorMessage = 'Network error. Please check your connection.';
      } else {
        // Other errors
        console.error('📡 Error message:', error.message);
        errorMessage = error.message || 'Failed to load attendance history';
      }
      
      setError(errorMessage);
      setAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  // Safe data access helper functions - updated for backend data structure
  const getSubjectName = (record) => {
    // Backend populates subject, so we can access subject.name
    return record.subject?.name || record.subjectName || 'Unknown Subject';
  };

  const getDate = (record) => {
    if (record.date) {
      try {
        return new Date(record.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      } catch (e) {
        console.warn('Date parsing error:', e);
        return record.date;
      }
    }
    return record.attendanceDate || 'N/A';
  };

  const getScannedAt = (record) => {
    if (record.scannedAt) {
      try {
        return new Date(record.scannedAt).toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (e) {
        console.warn('ScannedAt parsing error:', e);
        return record.scannedAt;
      }
    }
    return record.timestamp || 'N/A';
  };

  const getStatus = (record) => {
    const status = record.status || record.attendanceStatus || 'present';
    return status.toLowerCase(); // Normalize status to lowercase
  };

  const getStatusColor = (status) => {
    const normalizedStatus = status.toLowerCase();
    switch (normalizedStatus) {
      case 'present': return '#28a745';
      case 'absent': return '#dc3545';
      case 'late': return '#ffc107';
      default: return '#6c757d';
    }
  };

  const retryFetch = () => {
    fetchAttendanceHistory();
  };

  // Check if the error is about enrollment
  const isEnrollmentError = error.includes('enrolled') || error.includes('enrollment');

  // Debug information
  const debugInfo = process.env.NODE_ENV === 'development' && (
    <div style={{ 
      marginTop: '10px', 
      padding: '10px', 
      backgroundColor: '#f8f9fa', 
      borderRadius: '5px',
      fontSize: '0.8em',
      border: '1px solid #dee2e6'
    }}>
      <strong>Debug Info:</strong> 
      User ID: {user?.id || user?._id} | 
      Records: {attendance.length} | 
      Loading: {loading.toString()} | 
      Error: {error || 'none'}
    </div>
  );

  return (
    <div>
      <h1 style={{ marginBottom: 20, color: '#333' }}>Attendance History</h1>
      
      <div className="card" style={{ marginBottom: 30 }}>
        <h2 style={{ marginBottom: 20 }}>Your Attendance Records</h2>

        {debugInfo}

        {error && (
          <div className="alert alert-error">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ flex: 1 }}>{error}</span>
                <button 
                  onClick={retryFetch}
                  className="btn btn-sm btn-outline"
                  style={{ marginLeft: '10px', whiteSpace: 'nowrap' }}
                >
                  Retry
                </button>
              </div>
              
              {isEnrollmentError && (
                <div style={{ 
                  padding: '12px', 
                  backgroundColor: 'rgba(255, 255, 255, 0.3)', 
                  borderRadius: '6px',
                  fontSize: '0.9em'
                }}>
                  <strong>Need help?</strong>
                  <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
                    <li>Contact your class teacher or administrator</li>
                    <li>Ensure you are properly registered in the system</li>
                    <li>Verify your student account is active</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <span>Loading attendance records...</span>
          </div>
        ) : attendance.length === 0 && !error ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📊</div>
            <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>No attendance records found.</p>
            <p>Your attendance history will appear here after you scan QR codes.</p>
            <div style={{ marginTop: '20px', fontSize: '0.9em', color: '#888' }}>
              <p><strong>How to get started:</strong></p>
              <ol style={{ textAlign: 'left', display: 'inline-block', margin: '10px 0' }}>
                <li>Wait for your teacher to display a QR code in class</li>
                <li>Use the QR Scanner to scan the code</li>
                <li>Your attendance will be recorded automatically</li>
              </ol>
            </div>
            <button 
              onClick={retryFetch}
              className="btn btn-outline"
              style={{ marginTop: '15px' }}
            >
              Check Again
            </button>
          </div>
        ) : attendance.length > 0 ? (
          <>
            <div style={{ marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ margin: 0, color: '#666' }}>
                Showing <strong>{attendance.length}</strong> attendance record{attendance.length !== 1 ? 's' : ''}
              </p>
              <button 
                onClick={retryFetch}
                className="btn btn-sm btn-outline"
              >
                Refresh
              </button>
            </div>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Scanned At</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record, index) => (
                    <tr key={record._id || record.id || index}>
                      <td>
                        <strong>{getSubjectName(record)}</strong>
                        {record.class?.name && (
                          <div style={{ fontSize: '0.8em', color: '#666', marginTop: '2px' }}>
                            Class: {record.class.name}
                          </div>
                        )}
                      </td>
                      <td>{getDate(record)}</td>
                      <td>
                        <span
                          style={{
                            color: getStatusColor(getStatus(record)),
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            fontSize: '0.85em',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: getStatusColor(getStatus(record)) + '20'
                          }}
                        >
                          {getStatus(record)}
                        </span>
                      </td>
                      <td>
                        <small style={{ color: '#666' }}>
                          {getScannedAt(record)}
                        </small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary Statistics */}
            <div style={{ 
              marginTop: 20, 
              padding: 15, 
              backgroundColor: '#f8f9fa', 
              borderRadius: 8,
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 15
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Total Records</div>
                <div style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#333' }}>
                  {attendance.length}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Present</div>
                <div style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#28a745' }}>
                  {attendance.filter(record => getStatus(record) === 'present').length}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Absent</div>
                <div style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#dc3545' }}>
                  {attendance.filter(record => getStatus(record) === 'absent').length}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Attendance Rate</div>
                <div style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#007bff' }}>
                  {attendance.length > 0 
                    ? `${((attendance.filter(record => getStatus(record) === 'present').length / attendance.length) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default AttendanceHistory;