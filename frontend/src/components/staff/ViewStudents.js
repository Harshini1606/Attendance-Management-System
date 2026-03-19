import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../utils/api';

const ViewStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');

    const fetchStudents = async () => {
        try {
            setLoading(true);
            setMessage('');
            const response = await staffAPI.get('/students');
            console.log('🟡 Students API Response:', response.data);
            
            if (response.data.success) {
                const studentsData = response.data.data || [];
                
                // Log each student's class information for debugging
                studentsData.forEach(student => {
                    console.log(`Student: ${student.name}`, {
                        class: student.class,
                        className: student.class?.name,
                        classSection: student.class?.section,
                        classAcademicYear: student.class?.academicYear
                    });
                });
                
                setStudents(studentsData);
                
                if (studentsData.length === 0) {
                    setMessage('No students found in your classes.');
                }
            } else {
                setMessage(response.data.message || 'Failed to load students');
            }
        } catch (error) {
            console.error('Error fetching students:', error);
            setMessage('Error loading students');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // Filter students based on search term
    const filteredStudents = students.filter(student =>
        student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.class?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Format class display
    const getClassDisplay = (student) => {
        if (!student.class) return 'No class assigned';
        const className = student.class.name || 'Unknown';
        const classSection = student.class.section || 'N/A';
        return `${className}-${classSection}`;
    };

    // Format enrollment date
    const getEnrollmentDate = (student) => {
        return student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A';
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h1>View Students</h1>
                <button onClick={fetchStudents} style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    🔄 Refresh
                </button>
            </div>

            {/* Search Box */}
            <div style={{ marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder="Search by name, ID, email, class..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
            </div>

            {/* Message Display */}
            {message && (
                <div style={{ 
                    padding: '12px', 
                    marginBottom: '20px', 
                    borderRadius: '4px',
                    backgroundColor: message.includes('No students') ? '#fff3cd' : '#f8d7da',
                    color: message.includes('No students') ? '#856404' : '#721c24',
                    border: `1px solid ${message.includes('No students') ? '#ffeaa7' : '#f5c6cb'}`
                }}>
                    {message}
                </div>
            )}

            {/* Students Count */}
            <div style={{ marginBottom: '20px' }}>
                <p><strong>Student List ({filteredStudents.length})</strong></p>
            </div>

            {loading ? (
                <p>Loading students...</p>
            ) : filteredStudents.length === 0 && students.length > 0 ? (
                <p>No students match your search criteria.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa' }}>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Student ID</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Class</th>
                                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Enrollment Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, index) => (
                                <tr key={student._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                    <td style={{ padding: '12px' }}>{student.studentId || 'N/A'}</td>
                                    <td style={{ padding: '12px' }}>{student.name}</td>
                                    <td style={{ padding: '12px' }}>{student.email}</td>
                                    <td style={{ padding: '12px' }}>{getClassDisplay(student)}</td>
                                    <td style={{ padding: '12px' }}>{getEnrollmentDate(student)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ViewStudents;