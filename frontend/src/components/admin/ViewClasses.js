import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { Link } from 'react-router-dom';

/**
 * ViewClasses component
 * Fetches and displays all classes with summary statistics and basic actions.
 */
const ViewClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await adminAPI.get('/classes');
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setMessage('Error loading classes: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getStaffName = (staff) => {
    if (!staff) return 'Not assigned';
    return staff.name || staff.email || 'Unnamed Staff';
  };

  const getStudentCount = (students) => {
    if (!students || !Array.isArray(students)) return '0 students';
    return `${students.length} student${students.length !== 1 ? 's' : ''}`;
  };

  const getSubjectCount = (subjects) => {
    if (!subjects || !Array.isArray(subjects)) return '0 subjects';
    return `${subjects.length} subject${subjects.length !== 1 ? 's' : ''}`;
  };

  if (loading) {
    return (
      <div className="loading" role="status" aria-label="Loading classes">
        <div className="spinner" aria-hidden="true"></div>
        <p>Loading classes...</p>
      </div>
    );
  }

  return (
    <section>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <h1 style={{ color: '#333' }}>Class Details</h1>
        <Link to="/admin/dashboard" className="btn btn-outline-secondary" aria-label="Back to Dashboard">
          ← Back to Dashboard
        </Link>
      </header>

      {message && (
        <div className={`alert ${message.toLowerCase().includes('error') ? 'alert-error' : 'alert-success'}`} role="alert">
          {message}
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3>All Classes ({classes.length})</h3>
          <Link to="/admin/add-class" className="btn btn-primary" aria-label="Add New Class">
            + Add New Class
          </Link>
        </div>

        {classes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
            <p>No classes found.</p>
            <Link to="/admin/add-class" className="btn btn-primary" aria-label="Create Your First Class">
              Create Your First Class
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="List of classes">
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: 12, textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Class Name</th>
                  <th style={{ padding: 12, textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Section</th>
                  <th style={{ padding: 12, textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Students</th>
                  <th style={{ padding: 12, textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Subjects</th>
                  <th style={{ padding: 12, textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Staff</th>
                  <th style={{ padding: 12, textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((cls) => (
                  <tr key={cls._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: 12 }}>
                      <strong>{cls.name}</strong>
                    </td>
                    <td style={{ padding: 12 }}>
                      <span style={{ background: '#e9ecef', padding: '4px 8px', borderRadius: 4, fontSize: '0.9em' }}>
                        {cls.section}
                      </span>
                    </td>
                    <td style={{ padding: 12 }}>{getStudentCount(cls.students)}</td>
                    <td style={{ padding: 12 }}>{getSubjectCount(cls.subjects)}</td>
                    <td style={{ padding: 12 }}>
                      <span
                        style={{
                          color: cls.classTeacher ? '#28a745' : '#dc3545',
                          fontWeight: cls.classTeacher ? 'bold' : 'normal'
                        }}
                      >
                        {getStaffName(cls.classTeacher)}
                      </span>
                    </td>
                    <td style={{ padding: 12 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-sm btn-outline-primary" aria-label={`Edit class ${cls.name}`}>
                          Edit
                        </button>
                        <button className="btn btn-sm btn-outline-secondary" aria-label={`View details of class ${cls.name}`}>
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Class Statistics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 15,
          marginTop: 20
        }}
        aria-label="Class statistics"
      >
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#007bff' }}>{classes.length}</div>
          <div>Total Classes</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#28a745' }}>
            {classes.filter((c) => c.classTeacher).length}
          </div>
          <div>Classes with Staff</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#6c757d' }}>
            {classes.reduce((total, c) => total + (c.students?.length || 0), 0)}
          </div>
          <div>Total Students</div>
        </div>
        <div className="card" style={{ textAlign: '2em', fontWeight: 'bold', color: '#ffc107' }}>
          {classes.reduce((total, c) => total + (c.subjects?.length || 0), 0)}
          <div>Total Subjects</div>
        </div>
      </div>
    </section>
  );
};

export default ViewClasses;
