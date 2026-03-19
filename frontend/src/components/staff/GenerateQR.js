import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../utils/api';

const GenerateQR = () => {
    const [formData, setFormData] = useState({
        subjectId: '',
        classId: '',
        date: ''
    });
    const [subjects, setSubjects] = useState([]);
    const [availableClasses, setAvailableClasses] = useState([]);
    const [qrCode, setQrCode] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // ✅ This function should be inside the component, before useEffect
    const fetchMySubjects = async () => {
        try {
            const response = await staffAPI.get('/subjects');
            console.log('🟡 Subjects API Response:', response.data);
            
            if (response.data.success) {
                setSubjects(response.data.data || []);
                console.log('✅ Subjects loaded successfully:', response.data.data);
            } else {
                setMessage(response.data.message || 'Failed to load subjects');
            }
        } catch (error) {
            console.error('❌ Error fetching subjects:', error);
            const errorMessage = error.response?.data?.message || 'Error loading subjects';
            setMessage(errorMessage);
            
            // If it's a 404, show the specific message
            if (error.response?.status === 404) {
                setMessage(error.response.data.message);
            }
        }
    };

    // ✅ useEffect to fetch subjects when component mounts
    useEffect(() => {
        fetchMySubjects();
    }, []);

    const handleSubjectChange = (e) => {
        const subjectId = e.target.value;
        setFormData(prev => ({
            ...prev,
            subjectId: subjectId,
            classId: '' // Reset class when subject changes
        }));

        // Find the selected subject and get its classes
        const selectedSubject = subjects.find(sub => sub._id === subjectId);
        if (selectedSubject && selectedSubject.classes) {
            setAvailableClasses(selectedSubject.classes);
            console.log('🟡 Classes for subject:', selectedSubject.classes);
            
            // If only one class, auto-select it
            if (selectedSubject.classes.length === 1) {
                setFormData(prev => ({
                    ...prev,
                    subjectId: subjectId,
                    classId: selectedSubject.classes[0]._id
                }));
            }
        } else {
            setAvailableClasses([]);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleGenerateQR = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setQrCode(null);

        if (!formData.subjectId || !formData.date) {
            setMessage('Please select subject and date');
            setLoading(false);
            return;
        }

        try {
            const response = await staffAPI.post('/generate-qr', formData);
            
            if (response.data.qrCode) {
                setQrCode(response.data);
                setMessage('QR code generated successfully!');
                
                console.log('✅ QR Generated:', response.data);
            } else {
                setMessage('Failed to generate QR code');
            }
        } catch (error) {
            console.error('QR generation error:', error);
            const errorMessage = error.response?.data?.message || 'Error generating QR code';
            setMessage(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Get selected subject details
    const selectedSubject = subjects.find(sub => sub._id === formData.subjectId);
    const selectedClass = availableClasses.find(cls => cls._id === formData.classId);

    // Inline Styles
    const styles = {
        container: {
            padding: '24px',
            maxWidth: '600px',
            margin: '0 auto',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        },
        header: {
            textAlign: 'center',
            marginBottom: '32px'
        },
        title: {
            fontSize: '28px',
            fontWeight: '700',
            color: '#2c3e50',
            marginBottom: '8px'
        },
        card: {
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            padding: '32px',
            border: '1px solid #e9ecef',
            marginBottom: '24px'
        },
        formGroup: {
            marginBottom: '24px'
        },
        label: {
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#495057',
            marginBottom: '8px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        requiredStar: {
            color: '#dc3545',
            marginLeft: '4px'
        },
        input: {
            width: '100%',
            padding: '12px 16px',
            fontSize: '16px',
            border: '2px solid #e9ecef',
            borderRadius: '8px',
            transition: 'all 0.3s ease',
            backgroundColor: '#fff',
            boxSizing: 'border-box'
        },
        select: {
            width: '100%',
            padding: '12px 16px',
            fontSize: '16px',
            border: '2px solid #e9ecef',
            borderRadius: '8px',
            backgroundColor: '#fff',
            cursor: 'pointer'
        },
        submitBtn: {
            background: 'linear(135deg, #a8c0ff 0%, #c2e9fb 100%)', // Lighter gradient
            color: 'black', // ✅ CHANGED TO BLACK
            border: 'none',
            borderRadius: '8px',
            padding: '16px 32px',
            fontSize: '16px',
            fontWeight: '700', // Bolder for better readability
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            width: '100%',
            boxShadow: '0 4px 15px rgba(168, 192, 255, 0.3)',
            textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)' // Added for better contrast
        },
        submitBtnDisabled: {
            opacity: '0.6',
            cursor: 'not-allowed'
        },
        message: {
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '20px',
            textAlign: 'center',
            fontWeight: '500'
        },
        successMessage: {
            background: '#d4edda',
            color: '#155724',
            border: '1px solid #c3e6cb'
        },
        errorMessage: {
            background: '#f8d7da',
            color: '#721c24',
            border: '1px solid #f5c6cb'
        },
        infoBox: {
            background: '#e7f3ff',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid #b3d9ff'
        },
        qrContainer: {
            textAlign: 'center',
            padding: '20px',
            background: '#f8f9fa',
            borderRadius: '12px',
            marginTop: '20px'
        },
        qrImage: {
            maxWidth: '100%',
            height: 'auto',
            border: '2px solid #dee2e6',
            borderRadius: '8px'
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Generate QR Code</h1>
                <p style={{color: '#6c757d'}}>Create attendance QR codes for your classes</p>
            </div>

            {/* My Subjects & Classes Info */}
            <div style={styles.card}>
                <h3 style={{marginBottom: '16px', color: '#2c3e50'}}>My Subjects & Classes</h3>
                
                {subjects.length === 0 ? (
                    <div style={styles.infoBox}>
                        <p>No subjects assigned. Please contact admin to assign subjects and classes.</p>
                    </div>
                ) : (
                    <div style={styles.infoBox}>
                        <p><strong>Total Subjects:</strong> {subjects.length}</p>
                        <p><strong>Total Classes:</strong> {subjects.reduce((total, sub) => total + (sub.classes?.length || 0), 0)}</p>
                    </div>
                )}
            </div>

            {/* QR Generation Form */}
            <div style={styles.card}>
                <form onSubmit={handleGenerateQR}>
                    {/* Subject Selection */}
                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="subjectId">
                            Select Subject <span style={styles.requiredStar}>*</span>
                        </label>
                        <select
                            id="subjectId"
                            name="subjectId"
                            value={formData.subjectId}
                            onChange={handleSubjectChange}
                            required
                            style={styles.select}
                        >
                            <option value="">Select a subject</option>
                            {subjects.map(subject => (
                                <option key={subject._id} value={subject._id}>
                                    {subject.name} ({subject.classes?.length || 0} classes)
                                </option>
                            ))}
                        </select>
                        {subjects.length > 0 && (
                            <p style={{fontSize: '13px', color: '#6c757d', marginTop: '6px'}}>
                                {subjects.length} subject(s) available
                            </p>
                        )}
                    </div>

                    {/* Class Selection */}
                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="classId">
                            Select Class
                        </label>
                        {availableClasses.length === 0 && formData.subjectId ? (
                            <div style={{padding: '12px', background: '#fff3cd', borderRadius: '6px', color: '#856404'}}>
                                No classes available for this subject
                            </div>
                        ) : availableClasses.length === 1 ? (
                            <div style={{padding: '12px', background: '#d4edda', borderRadius: '6px', color: '#155724'}}>
                                <strong>Only one class available:</strong> {availableClasses[0]?.name}-{availableClasses[0]?.section}
                                <input type="hidden" name="classId" value={availableClasses[0]?._id} />
                            </div>
                        ) : (
                            <select
                                id="classId"
                                name="classId"
                                value={formData.classId}
                                onChange={handleChange}
                                style={styles.select}
                            >
                                <option value="">Select a class (optional)</option>
                                {availableClasses.map(cls => (
                                    <option key={cls._id} value={cls._id}>
                                        {cls.name}-{cls.section} ({cls.academicYear})
                                    </option>
                                ))}
                            </select>
                        )}
                        {availableClasses.length > 1 && (
                            <p style={{fontSize: '13px', color: '#6c757d', marginTop: '6px'}}>
                                {availableClasses.length} classes available for this subject
                            </p>
                        )}
                    </div>

                    {/* Date Selection */}
                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="date">
                            Date <span style={styles.requiredStar}>*</span>
                        </label>
                        <input
                            type="date"
                            id="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            required
                            style={styles.input}
                        />
                        <p style={{fontSize: '13px', color: '#6c757d', marginTop: '6px'}}>
                            Select the date for attendance
                        </p>
                    </div>

                    {/* Selected Subject Info */}
                    {selectedSubject && (
                        <div style={{...styles.infoBox, background: '#d1ecf1', borderColor: '#bee5eb'}}>
                            <p><strong>Subject:</strong> {selectedSubject.name} | <strong>Code:</strong> {selectedSubject.code}</p>
                            <p><strong>Classes:</strong> {selectedSubject.classes?.length || 0}</p>
                            {selectedClass && (
                                <p><strong>Generating for:</strong> {selectedClass.name}-{selectedClass.section}</p>
                            )}
                        </div>
                    )}

                    {/* Message Display */}
                    {message && (
                        <div style={{
                            ...styles.message,
                            ...(message.includes('successfully') ? styles.successMessage : styles.errorMessage)
                        }}>
                            {message}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.submitBtn,
                            ...(loading && styles.submitBtnDisabled)
                        }}
                    >
                        {loading ? 'Generating QR Code...' : 'Generate QR Code'}
                    </button>
                </form>

                {/* QR Code Display */}
                {qrCode && (
                    <div style={styles.qrContainer}>
                        <h3 style={{marginBottom: '16px', color: '#2c3e50'}}>Generated QR Code</h3>
                        <img 
                            src={qrCode.qrCode} 
                            alt="Attendance QR Code" 
                            style={styles.qrImage}
                        />
                        <div style={{marginTop: '16px', fontSize: '14px', color: '#6c757d'}}>
                            <p><strong>Subject:</strong> {qrCode.subject}</p>
                            <p><strong>Class:</strong> {qrCode.class}</p>
                            <p><strong>Date:</strong> {qrCode.date}</p>
                            <p><strong>Expires:</strong> {new Date(qrCode.expiresAt).toLocaleString()}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GenerateQR;