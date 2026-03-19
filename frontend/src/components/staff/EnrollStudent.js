import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../utils/api'; // Import staffAPI

const EnrollStudent = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        studentId: '',
        password: 'password123',
        classId: ''
    });
    const [availableClasses, setAvailableClasses] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [classesLoading, setClassesLoading] = useState(true);

    useEffect(() => {
        fetchStaffClasses();
    }, []);

const fetchStaffClasses = async () => {
    try {
        setClassesLoading(true);
        // ✅ Use staffAPI to get classes assigned to this staff
        const response = await staffAPI.get('/classes');
        console.log('🟡 Classes API Response:', response.data); // Debug log
        
        if (response.data.success) {
            // ✅ FIX: Handle both data formats
            const classesData = response.data.data;
            
            if (classesData && classesData.length > 0) {
                // Check if classes are in the new format { value, label } or old format { _id, name, section, academicYear }
                if (classesData[0].value) {
                    // New format: { value, label }
                    setAvailableClasses(classesData);
                } else {
                    // Old format: { _id, name, section, academicYear } - convert to dropdown format
                    const formattedClasses = classesData.map(cls => ({
                        value: cls._id,
                        label: `${cls.name}-${cls.section} (${cls.academicYear})`,
                        // Keep original data for display
                        ...cls
                    }));
                    setAvailableClasses(formattedClasses);
                    console.log('✅ Converted classes to dropdown format:', formattedClasses);
                }
            } else {
                console.log('⚠️ No classes available for this staff');
                setAvailableClasses([]);
            }
        } else {
            setMessage('Failed to load classes: ' + (response.data.message || 'Unknown error'));
            setAvailableClasses([]);
        }
    } catch (error) {
        console.error('❌ Error fetching classes:', error);
        console.error('Error response:', error.response?.data);
        setMessage('Failed to load available classes: ' + (error.response?.data?.message || error.message));
        setAvailableClasses([]);
    } finally {
        setClassesLoading(false);
    }
};

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Prepare data for API
    const studentData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        studentId: formData.studentId.trim(),
        password: formData.password,
        classId: formData.classId
    };

    console.log('🟡 Submitting student data:', studentData); // Debug log

    // Validation
    if (!studentData.name || !studentData.email || !studentData.studentId || !studentData.password) {
        setMessage('All fields are required');
        setLoading(false);
        return;
    }

    if (!studentData.classId) {
        setMessage('Please select a class');
        setLoading(false);
        return;
    }

    try {
        // ✅ USE staffAPI HERE - Staff enrolls students
        const response = await staffAPI.post('/enroll-student', studentData);
        console.log('✅ Enrollment response:', response.data); // Debug log
        
        if (response.data.success) {
            setMessage('Student enrolled successfully!');
            // Reset form
            setFormData({
                name: '',
                email: '',
                studentId: '',
                password: 'password123',
                classId: ''
            });
        }
    } catch (error) {
        console.error('❌ Enrollment error:', error);
        console.error('Error response:', error.response?.data); // Debug log
        const errorMessage = error.response?.data?.message || 'Error enrolling student';
        setMessage(errorMessage);
    } finally {
        setLoading(false);
    }
};

    // Inline Styles (same as before)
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
            border: '1px solid #e9ecef'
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
        helpText: {
            fontSize: '13px',
            color: '#6c757d',
            marginTop: '6px',
            fontStyle: 'italic'
        },
        submitBtn: {
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '16px 32px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            width: '100%',
            boxShadow: '0 4px 15px rgba(40, 167, 69, 0.3)'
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
        classInfo: {
            background: '#e7f3ff',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '14px',
            color: '#0066cc'
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Enroll New Student</h1>
            </div>

            <div style={styles.card}>
                <form onSubmit={handleSubmit}>
                    {/* Personal Information */}
                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="name">
                            Name <span style={styles.requiredStar}>*</span>
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter student name"
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="email">
                            Email <span style={styles.requiredStar}>*</span>
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter student email"
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="studentId">
                            Student ID <span style={styles.requiredStar}>*</span>
                        </label>
                        <input
                            type="text"
                            id="studentId"
                            name="studentId"
                            value={formData.studentId}
                            onChange={handleChange}
                            placeholder="Enter student ID"
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="password">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Set student password"
                            style={styles.input}
                        />
                        <p style={styles.helpText}>
                            Default password is set to "password123"
                        </p>
                    </div>

                    {/* Class Assignment */}
                    <div style={styles.formGroup}>
                        <label style={styles.label} htmlFor="classId">
                            Class Assignment <span style={styles.requiredStar}>*</span>
                        </label>
                        
                        <div style={styles.classInfo}>
                            Choose from {availableClasses.length} available classes
                        </div>
                        
                     <select
    id="classId"
    name="classId"
    value={formData.classId}
    onChange={handleChange}
    required
    style={styles.select}
    disabled={classesLoading}
>
    <option value="">Select a class</option>
    {availableClasses.map(cls => (
        <option key={cls.value || cls._id} value={cls.value || cls._id}>
            {cls.label || `${cls.name}-${cls.section} (${cls.academicYear})`}
        </option>
    ))}
</select>
                        {classesLoading && (
                            <p style={styles.helpText}>Loading classes...</p>
                        )}
                    </div>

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
                        {loading ? 'Enrolling Student...' : 'Enroll Student'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EnrollStudent;