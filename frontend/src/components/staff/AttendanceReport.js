import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

/**
 * AttendanceReport component for staff users.
 * Allows filtering attendance records by student, subject, and date range.
 */
const AttendanceReport = () => {
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({
    studentId: '',
    subjectId: '',
    classId: '',
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchStudents();
    fetchSubjects();
    fetchClasses();
    fetchAttendance();
  }, []);

  // Load students for filter dropdown with error handling
  const fetchStudents = async () => {
    try {
      setError('');
      const response = await staffAPI.get('/students');
      
      // Handle different API response structures
      let studentsData = [];
      if (Array.isArray(response.data)) {
        studentsData = response.data;
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        studentsData = response.data.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        studentsData = response.data.data;
      } else if (response.data?.students && Array.isArray(response.data.students)) {
        studentsData = response.data.students;
      }
      
      console.log('Students data:', studentsData);
      setStudents(studentsData || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      setStudents([]);
    }
  };

  // Load subjects for filter dropdown with error handling
  const fetchSubjects = async () => {
    try {
      setError('');
      const response = await staffAPI.get('/subjects');
      
      // Handle different API response structures
      let subjectsData = [];
      if (Array.isArray(response.data)) {
        subjectsData = response.data;
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        subjectsData = response.data.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        subjectsData = response.data.data;
      } else if (response.data?.subjects && Array.isArray(response.data.subjects)) {
        subjectsData = response.data.subjects;
      }
      
      console.log('Subjects data:', subjectsData);
      setSubjects(subjectsData || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      setSubjects([]);
    }
  };

  // Load classes for filter dropdown
  const fetchClasses = async () => {
    try {
      const response = await staffAPI.get('/classes');
      let classesData = [];
      
      if (Array.isArray(response.data)) {
        classesData = response.data;
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        classesData = response.data.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        classesData = response.data.data;
      }
      
      console.log('Classes data:', classesData);
      setClasses(classesData || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setClasses([]);
    }
  };

  // Fetch attendance data based on current filters
// Fetch attendance data based on current filters
const fetchAttendance = async () => {
  setLoading(true);
  setError('');
  
  try {
    const params = {};
    if (filters.studentId && filters.studentId !== '') params.studentId = filters.studentId;
    if (filters.subjectId && filters.subjectId !== '') params.subjectId = filters.subjectId;
    if (filters.classId && filters.classId !== '') params.classId = filters.classId;
    
    // FIX: Convert dates from YYYY-MM-DD to DD-MM-YYYY format
    if (filters.startDate) {
      params.startDate = formatDateToDDMMYYYY(filters.startDate);
    }
    if (filters.endDate) {
      params.endDate = formatDateToDDMMYYYY(filters.endDate);
    }

    console.log('🟡 Frontend: Fetching attendance with params:', params);
    
    // Use the correct backend endpoint
    let response;
    try {
      response = await staffAPI.get('/attendance-report', { params });
      console.log('✅ Frontend: Successfully called /attendance-report');
    } catch (firstError) {
      console.log('❌ Frontend: /attendance-report failed, trying alternatives...');
      try {
        response = await staffAPI.get('/attendance/report', { params });
        console.log('✅ Frontend: Successfully called /attendance/report');
      } catch (secondError) {
        response = await staffAPI.get('/attendance', { params });
        console.log('✅ Frontend: Successfully called /attendance');
      }
    }
    
    console.log('📊 Frontend: Attendance API Response:', response.data);

    // Handle the expected response format from backend
    let attendanceData = [];
    let studentFilterData = [];
    let subjectFilterData = [];
    let classFilterData = [];
    let summaryData = {};

    if (response.data?.success) {
      // New format with success flag
      attendanceData = response.data.data || [];
      studentFilterData = response.data.filters?.students || [];
      subjectFilterData = response.data.filters?.subjects || [];
      classFilterData = response.data.filters?.classes || [];
      summaryData = response.data.summary || {};
      
      console.log('✅ Frontend: Using new response format');
    } else if (Array.isArray(response.data)) {
      // Fallback: direct array
      attendanceData = response.data;
      console.log('✅ Frontend: Using array response format');
    } else if (response.data?.data && Array.isArray(response.data.data)) {
      // Fallback: data array
      attendanceData = response.data.data;
      console.log('✅ Frontend: Using data array format');
    }
    
    console.log('📋 Frontend: Processed attendance data:', attendanceData);
    setAttendance(attendanceData || []);
    
    // Update filters if new data is available
    if (studentFilterData.length > 0) {
      setStudents(studentFilterData);
    }
    if (subjectFilterData.length > 0) {
      setSubjects(subjectFilterData);
    }
    if (classFilterData.length > 0) {
      setClasses(classFilterData);
    }
    
  } catch (error) {
    console.error('🔴 Frontend: Error fetching attendance:', error);
    let errorMessage = 'Failed to load attendance records';
    
    if (error.response?.status === 401) {
      errorMessage = 'Session expired. Please log in again.';
    } else if (error.response?.status === 403) {
      errorMessage = 'Access denied. You do not have permission to view attendance records.';
    } else if (error.response?.status === 404) {
      // 404 is not necessarily an error - it might mean no records found
      console.log('ℹ️ Frontend: No attendance records found for the selected filters');
      setAttendance([]);
      setLoading(false);
      return;
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message.includes('Network Error')) {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout. Please try again.';
    }
    
    setError(errorMessage);
    setAttendance([]);
  } finally {
    setLoading(false);
  }
};

// Add this helper function to convert YYYY-MM-DD to DD-MM-YYYY
const formatDateToDDMMYYYY = (dateString) => {
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (error) {
    console.error('Date conversion error:', error);
    return dateString;
  }
};

  // Update filters when inputs change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit filter form to reload attendance data
  const handleSubmit = (e) => {
    e.preventDefault();
    fetchAttendance();
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      studentId: '',
      subjectId: '',
      classId: '',
      startDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    });
  };

  // Safe data access helper functions
  const getStudentName = (record) => {
    return record.student?.name || 
           record.studentName || 
           'Unknown Student';
  };

  const getStudentId = (record) => {
    return record.student?.studentId || 
           record.studentId || 
           'N/A';
  };

  const getSubjectName = (record) => {
    return record.subject?.name || 
           record.subjectName || 
           'Unknown Subject';
  };

  const getClassName = (record) => {
    return record.class?.name || 
           record.className || 
           'N/A';
  };

  const getStatus = (record) => {
    return record.status || 'unknown';
  };

  const getDate = (record) => {
    return record.date ? new Date(record.date).toLocaleDateString() : 'N/A';
  };

  const getScannedAt = (record) => {
    return record.scannedAt ? new Date(record.scannedAt).toLocaleString() : 'N/A';
  };

  // Format date for display
  const formatDisplayDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Convert date to DD-MM-YYYY format for backend
  const formatDateForBackend = (dateString) => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch (error) {
      return dateString;
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 30, color: '#333' }}>Attendance Report</h1>

      {error && (
        <div className="alert alert-error" role="alert">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error}</span>
            <button 
              onClick={fetchAttendance} 
              className="btn btn-sm btn-outline"
              style={{ marginLeft: '10px' }}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="card" role="region" aria-label="Filters section">
        <h2 style={{ marginBottom: 20 }}>Filters</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 15,
              alignItems: 'end'
            }}
          >
            <div className="form-group">
              <label htmlFor="studentId" className="form-label">Student</label>
              <select
                id="studentId"
                name="studentId"
                className="form-control"
                value={filters.studentId}
                onChange={handleFilterChange}
              >
                <option value="">All Students</option>
                {Array.isArray(students) && students.map(student => (
                  <option key={student._id} value={student._id}>
                    {student.name} ({student.studentId || 'N/A'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="subjectId" className="form-label">Subject</label>
              <select
                id="subjectId"
                name="subjectId"
                className="form-control"
                value={filters.subjectId}
                onChange={handleFilterChange}
              >
                <option value="">All Subjects</option>
                {Array.isArray(subjects) && subjects.map(subject => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="classId" className="form-label">Class</label>
              <select
                id="classId"
                name="classId"
                className="form-control"
                value={filters.classId}
                onChange={handleFilterChange}
              >
                <option value="">All Classes</option>
                {Array.isArray(classes) && classes.map(cls => (
                  <option key={cls._id || cls.value} value={cls._id || cls.value}>
                    {cls.name || cls.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="startDate" className="form-label">Start Date</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                className="form-control"
                value={filters.startDate}
                onChange={handleFilterChange}
                aria-label="Start date for attendance filter"
                max={filters.endDate || new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate" className="form-label">End Date</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                className="form-control"
                value={filters.endDate}
                onChange={handleFilterChange}
                aria-label="End date for attendance filter"
                min={filters.startDate}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                aria-busy={loading}
              >
                {loading ? 'Loading...' : 'Apply Filters'}
              </button>
              <button 
                type="button" 
                onClick={clearFilters}
                className="btn btn-outline"
              >
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="card" role="region" aria-live="polite" aria-label="Attendance records">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2>Attendance Records</h2>
          {(filters.startDate || filters.endDate) && (
            <span style={{ color: '#666', fontSize: '0.9rem' }}>
              Date Range: {formatDisplayDate(filters.startDate)} - {formatDisplayDate(filters.endDate)}
            </span>
          )}
        </div>

        {loading ? (
          <div className="loading-spinner" role="status" aria-label="Loading attendance records">
            <div className="spinner" aria-hidden="true"></div>
            <span style={{ marginLeft: '10px' }}>Loading attendance records...</span>
          </div>
        ) : attendance.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📊</div>
            <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>
              No attendance records found for the selected filters.
            </p>
            <p>Please try different filter criteria.</p>
            <button 
              onClick={clearFilters}
              className="btn btn-outline"
              style={{ marginTop: '10px' }}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table" aria-label="Attendance records table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Student ID</th>
                    <th>Subject</th>
                    <th>Class</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Scanned At</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map(record => (
                    <tr key={record._id || record.id}>
                      <td>{getStudentName(record)}</td>
                      <td>{getStudentId(record)}</td>
                      <td>{getSubjectName(record)}</td>
                      <td>{getClassName(record)}</td>
                      <td>{getDate(record)}</td>
                      <td>
                        <span
                          style={{
                            color: getStatus(record) === 'present' ? '#28a745' : 
                                   getStatus(record) === 'absent' ? '#dc3545' : '#ffc107',
                            fontWeight: 'bold',
                            textTransform: 'uppercase'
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
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: 15
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Total Records</div>
                <div style={{ fontSize: '1.2em', fontWeight: 'bold', color: '#333' }}>
                  {attendance.length}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Present</div>
                <div style={{ fontSize: '1.2em', fontWeight: 'bold', color: '#28a745' }}>
                  {attendance.filter(record => getStatus(record) === 'present').length}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.9em', color: '#666' }}>Absent</div>
                <div style={{ fontSize: '1.2em', fontWeight: 'bold', color: '#dc3545' }}>
                  {attendance.filter(record => getStatus(record) === 'absent').length}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AttendanceReport;