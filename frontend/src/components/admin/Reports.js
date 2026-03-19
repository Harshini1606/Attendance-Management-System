import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';

/**
 * Reports component for filtering and viewing attendance summaries.
 */
const Reports = () => {
  const [reports, setReports] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({
    classId: '',
    date: new Date().toISOString().split('T')[0],
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
    fetchReports();
  }, []);

  // Fetch available classes for filter dropdown
  const fetchClasses = async () => {
    try {
      setError('');
      const response = await adminAPI.get('/classes');
      
      let classesData = [];
      if (response.data?.success && Array.isArray(response.data.data)) {
        classesData = response.data.data;
      } else if (Array.isArray(response.data)) {
        classesData = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        classesData = response.data.data;
      }
      
      setClasses(classesData);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setError('Failed to load classes');
      setClasses([]);
    }
  };

  // Fetch reports filtered by selected class and date  
  const fetchReports = async () => {
    setLoading(true);
    setError('');
    
    try {
      const params = {};
      if (filters.classId) params.classId = filters.classId;
      if (filters.date) params.date = filters.date;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      console.log('🟡 Fetching reports with params:', params);
      
      const response = await adminAPI.get('/reports', { params });
      
      let reportsData = [];
      if (response.data?.success && Array.isArray(response.data.data)) {
        reportsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        reportsData = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        reportsData = response.data.data;
      }

      console.log('🟡 Processed reports data:', reportsData);
      setReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load attendance reports: ' + (error.response?.data?.message || error.message));
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  // Update filters on input change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Apply filters on submit
  const handleSubmit = (e) => {
    e.preventDefault();
    fetchReports();
  };

  // Reset filters
  const handleReset = () => {
    setFilters({
      classId: '',
      date: new Date().toISOString().split('T')[0],
      startDate: '',
      endDate: ''
    });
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

  return (
    <div>
      <h1 style={{ marginBottom: 30, color: '#333' }}>Attendance Reports</h1>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="card" role="region" aria-label="Report Filters">
        <h2 style={{ marginBottom: 20 }}>Filters</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto auto', gap: 15, alignItems: 'end' }}>
            <div className="form-group">
              <label htmlFor="classId" className="form-label">Class</label>
              <select
                name="classId"
                id="classId"
                className="form-control"
                value={filters.classId}
                onChange={handleFilterChange}
              >
                <option value="">All Classes</option>
                {Array.isArray(classes) &&
                  classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.name} {cls.section ? `- ${cls.section}` : ''}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date" className="form-label">Single Date</label>
              <input
                type="date"
                name="date"
                id="date"
                className="form-control"
                value={filters.date}
                onChange={handleFilterChange}
                aria-label="Select report date"
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label htmlFor="startDate" className="form-label">Date Range Start</label>
              <input
                type="date"
                name="startDate"
                id="startDate"
                className="form-control"
                value={filters.startDate}
                onChange={handleFilterChange}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate" className="form-label">Date Range End</label>
              <input
                type="date"
                name="endDate"
                id="endDate"
                className="form-control"
                value={filters.endDate}
                onChange={handleFilterChange}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                aria-busy={loading}
              >
                {loading ? 'Loading...' : 'Apply'}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleReset}
                disabled={loading}
              >
                Reset
              </button>
            </div>
          </div>
          <small style={{ color: '#666', marginTop: '10px', display: 'block' }}>
            Use either Single Date OR Date Range. Date Range will override Single Date.
          </small>
        </form>
      </div>

      <div className="card" role="region" aria-live="polite" aria-label="Attendance Summary">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2>Attendance Summary</h2>
          {reports.length > 0 && (
            <span style={{ color: '#666', fontSize: '0.9rem' }}>
              Showing {reports.length} record{reports.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {loading ? (
          <div className="loading-spinner" role="status" aria-label="Loading">
            <div className="spinner"></div>
            <span style={{ marginLeft: '10px' }}>Loading reports...</span>
          </div>
        ) : reports.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <p>No attendance records found for the selected filters.</p>
            <p>Please try selecting a different class or date.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table" aria-label="Attendance report table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Date</th>
                  <th>Present Students</th>
                  <th>Total Students</th>
                  <th>Attendance Percentage</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report, index) => (
                  <tr key={report.classId + '-' + report.date || index}>
                    <td>
                      <strong>{report.className}</strong>
                    </td>
                    <td>
                      {formatDisplayDate(report.date)}
                    </td>
                    <td>
                      <span style={{ color: '#28a745', fontWeight: 'bold' }}>
                        {report.present}
                      </span>
                    </td>
                    <td>{report.total}</td>
                    <td>
                      <span 
                        style={{ 
                          color: report.percentage >= 75 ? '#28a745' : 
                                 report.percentage >= 50 ? '#ffc107' : '#dc3545',
                          fontWeight: 'bold',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          backgroundColor: report.percentage >= 75 ? '#d4edda' : 
                                         report.percentage >= 50 ? '#fff3cd' : '#f8d7da'
                        }}
                      >
                        {report.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;