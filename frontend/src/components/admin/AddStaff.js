// import React, { useState, useEffect } from 'react';
// import { adminAPI } from '../../utils/api';

// /**
//  * AddStaff component for admin to create new staff accounts
//  */
// const AddStaff = () => {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     staffId: '',
//     password: 'staff123',
//     subjects: [''],
//     classId: '' // Store the selected class ID
//   });
//   const [availableClasses, setAvailableClasses] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [classesLoading, setClassesLoading] = useState(false);
//   const [message, setMessage] = useState('');

//   useEffect(() => {
//     fetchAvailableClasses();
//   }, []);

//   // Fetch available classes for assignment
//   const fetchAvailableClasses = async () => {
//     setClassesLoading(true);
//     try {
//       const response = await adminAPI.get('/classes');
//       console.log('Classes API Response:', response.data);
      
//       let classesData = [];
//       if (Array.isArray(response.data)) {
//         classesData = response.data;
//       } else if (response.data?.success && Array.isArray(response.data.data)) {
//         classesData = response.data.data;
//       } else if (response.data?.data && Array.isArray(response.data.data)) {
//         classesData = response.data.data;
//       } else if (response.data?.classes && Array.isArray(response.data.classes)) {
//         classesData = response.data.classes;
//       }

//       console.log('Available classes:', classesData);
//       setAvailableClasses(classesData || []);
//     } catch (error) {
//       console.error('Error fetching classes:', error);
//       setMessage('Failed to load available classes');
//     } finally {
//       setClassesLoading(false);
//     }
//   };

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubjectChange = (index, value) => {
//     const newSubjects = [...formData.subjects];
//     newSubjects[index] = value;
//     setFormData(prev => ({
//       ...prev,
//       subjects: newSubjects
//     }));
//   };

//   const addSubjectField = () => {
//     setFormData(prev => ({
//       ...prev,
//       subjects: [...prev.subjects, '']
//     }));
//   };

//   const removeSubjectField = (index) => {
//     if (formData.subjects.length > 1) {
//       const newSubjects = formData.subjects.filter((_, i) => i !== index);
//       setFormData(prev => ({
//         ...prev,
//         subjects: newSubjects
//       }));
//     }
//   };

// const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage('');

//     // Validation
//     if (!formData.name.trim()) {
//         setMessage('Please enter staff full name');
//         setLoading(false);
//         return;
//     }

//     if (!formData.email.trim()) {
//         setMessage('Please enter email address');
//         setLoading(false);
//         return;
//     }

//     if (!formData.staffId.trim()) {
//         setMessage('Please enter staff ID');
//         setLoading(false);
//         return;
//     }

//     // Validate subjects (remove empty ones and check if any remain)
//     const validSubjects = formData.subjects.filter(subject => subject.trim() !== '');
//     if (validSubjects.length === 0) {
//         setMessage('Please add at least one teaching subject');
//         setLoading(false);
//         return;
//     }

//     try {
//         // ✅ FIX: Send classId as an array, not a string
//         const payload = {
//             name: formData.name.trim(),
//             email: formData.email.trim().toLowerCase(),
//             staffId: formData.staffId.trim(),
//             password: formData.password,
//             subjects: validSubjects,
//             classes: formData.classId ? [formData.classId] : [] // ✅ Send as array with class ID
//         };

//         console.log('🟡 Creating staff with data:', payload);
        
//         const response = await adminAPI.post('/staff', payload);
        
//         if (response.data.success) {
//             setMessage('Staff member added successfully!');
//             // Reset form
//             setFormData({
//                 name: '',
//                 email: '',
//                 staffId: '',
//                 password: 'staff123',
//                 subjects: [''],
//                 classId: ''
//             });
            
//             // Clear success message after 5 seconds
//             setTimeout(() => {
//                 setMessage('');
//             }, 5000);
//         } else {
//             throw new Error(response.data.message || 'Failed to add staff member');
//         }
//     } catch (error) {
//         console.error('❌ Error adding staff:', error);
//         let errorMessage = 'Failed to add staff member';
        
//         if (error.response?.status === 400) {
//             errorMessage = error.response.data?.message || 'Invalid data provided';
//         } else if (error.response?.status === 409) {
//             errorMessage = 'Staff ID or email already exists';
//         } else if (error.response?.data?.message) {
//             errorMessage = error.response.data.message;
//         } else if (error.message.includes('Network Error')) {
//             errorMessage = 'Network error. Please check your connection.';
//         }
        
//         setMessage(errorMessage);
//     } finally {
//         setLoading(false);
//     }
// };

//   // Get the selected class name for display
//   const getSelectedClassName = () => {
//     if (!formData.classId) return '';
//     const selectedClass = availableClasses.find(cls => cls._id === formData.classId);
//     return selectedClass ? `${selectedClass.name} - ${selectedClass.section}` : '';
//   };

//   // Inline Styles
//   const styles = {
//     container: {
//       padding: '24px',
//       maxWidth: '600px',
//       margin: '0 auto',
//       fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
//     },
//     header: {
//       textAlign: 'center',
//       marginBottom: '32px'
//     },
//     title: {
//       fontSize: '28px',
//       fontWeight: '700',
//       color: '#2c3e50',
//       marginBottom: '8px'
//     },
//     card: {
//       background: 'white',
//       borderRadius: '12px',
//       boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
//       padding: '32px',
//       border: '1px solid #e9ecef',
//       marginBottom: '24px'
//     },
//     formGroup: {
//       marginBottom: '20px'
//     },
//     label: {
//       display: 'block',
//       fontSize: '14px',
//       fontWeight: '600',
//       color: '#495057',
//       marginBottom: '8px',
//       textTransform: 'uppercase',
//       letterSpacing: '0.5px'
//     },
//     requiredStar: {
//       color: '#dc3545',
//       marginLeft: '4px'
//     },
//     input: {
//       width: '100%',
//       padding: '12px 16px',
//       fontSize: '16px',
//       border: '2px solid #e9ecef',
//       borderRadius: '8px',
//       transition: 'all 0.3s ease',
//       backgroundColor: '#fff',
//       boxSizing: 'border-box'
//     },
//     select: {
//       width: '100%',
//       padding: '12px 16px',
//       fontSize: '16px',
//       border: '2px solid #e9ecef',
//       borderRadius: '8px',
//       backgroundColor: '#fff',
//       cursor: 'pointer'
//     },
//     subjectRow: {
//       display: 'flex',
//       gap: '10px',
//       alignItems: 'center',
//       marginBottom: '10px'
//     },
//     addButton: {
//       background: 'transparent',
//       border: '2px dashed #007bff',
//       color: '#007bff',
//       padding: '10px 20px',
//       borderRadius: '8px',
//       cursor: 'pointer',
//       fontSize: '14px',
//       fontWeight: '600',
//       transition: 'all 0.3s ease',
//       display: 'flex',
//       alignItems: 'center',
//       gap: '8px'
//     },
//     removeButton: {
//       background: '#dc3545',
//       color: 'white',
//       border: 'none',
//       borderRadius: '6px',
//       padding: '8px 12px',
//       cursor: 'pointer',
//       fontSize: '12px',
//       fontWeight: '600'
//     },
//     submitBtn: {
//       background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//       color: 'white',
//       border: 'none',
//       borderRadius: '8px',
//       padding: '16px 32px',
//       fontSize: '16px',
//       fontWeight: '700',
//       cursor: 'pointer',
//       transition: 'all 0.3s ease',
//       width: '100%',
//       boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
//     },
//     submitBtnDisabled: {
//       opacity: '0.6',
//       cursor: 'not-allowed'
//     },
//     message: {
//       padding: '16px',
//       borderRadius: '8px',
//       marginBottom: '20px',
//       textAlign: 'center',
//       fontWeight: '500'
//     },
//     successMessage: {
//       background: '#d4edda',
//       color: '#155724',
//       border: '1px solid #c3e6cb'
//     },
//     errorMessage: {
//       background: '#f8d7da',
//       color: '#721c24',
//       border: '1px solid #f5c6cb'
//     },
//     infoText: {
//       fontSize: '13px',
//       color: '#6c757d',
//       marginTop: '6px',
//       fontStyle: 'italic'
//     },
//     loadingText: {
//       padding: '12px',
//       textAlign: 'center',
//       color: '#666',
//       fontStyle: 'italic'
//     },
//     selectedClass: {
//       padding: '10px',
//       background: '#e7f3ff',
//       border: '1px solid #b3d9ff',
//       borderRadius: '6px',
//       marginTop: '8px',
//       fontSize: '14px'
//     }
//   };

//   return (
//     <div style={styles.container}>
//       <div style={styles.header}>
//         <h1 style={styles.title}>Add New Staff Member</h1>
//         <p style={{color: '#6c757d'}}>Create a new staff account with teaching assignments</p>
//       </div>

//       {/* Message Display */}
//       {message && (
//         <div style={{
//           ...styles.message,
//           ...(message.includes('successfully') ? styles.successMessage : styles.errorMessage)
//         }}>
//           {message}
//         </div>
//       )}

//       <div style={styles.card}>
//         <form onSubmit={handleSubmit}>
//           {/* Name */}
//           <div style={styles.formGroup}>
//             <label style={styles.label} htmlFor="name">
//               Name <span style={styles.requiredStar}>*</span>
//             </label>
//             <input
//               type="text"
//               id="name"
//               name="name"
//               value={formData.name}
//               onChange={handleInputChange}
//               placeholder="Enter staff full name"
//               required
//               style={styles.input}
//             />
//           </div>

//           {/* Email */}
//           <div style={styles.formGroup}>
//             <label style={styles.label} htmlFor="email">
//               Email <span style={styles.requiredStar}>*</span>
//             </label>
//             <input
//               type="email"
//               id="email"
//               name="email"
//               value={formData.email}
//               onChange={handleInputChange}
//               placeholder="Enter staff email address"
//               required
//               style={styles.input}
//             />
//           </div>

//           {/* Staff ID */}
//           <div style={styles.formGroup}>
//             <label style={styles.label} htmlFor="staffId">
//               Staff ID <span style={styles.requiredStar}>*</span>
//             </label>
//             <input
//               type="text"
//               id="staffId"
//               name="staffId"
//               value={formData.staffId}
//               onChange={handleInputChange}
//               placeholder="Enter unique staff ID"
//               required
//               style={styles.input}
//             />
//           </div>

//           {/* Password */}
//           <div style={styles.formGroup}>
//             <label style={styles.label} htmlFor="password">
//               Password
//             </label>
//             <input
//               type="text"
//               id="password"
//               name="password"
//               value={formData.password}
//               onChange={handleInputChange}
//               placeholder="••••••••"
//               style={styles.input}
//             />
//             <p style={styles.infoText}>Default password is set to "staff123"</p>
//           </div>

//           {/* Class Assignment - FIXED */}
//           <div style={styles.formGroup}>
//             <label style={styles.label} htmlFor="classId">
//               Class Assignment
//             </label>
            
//             {classesLoading ? (
//               <div style={styles.loadingText}>
//                 Loading available classes...
//               </div>
//             ) : availableClasses.length === 0 ? (
//               <div style={{ 
//                 padding: '12px', 
//                 background: '#fff3cd', 
//                 borderRadius: '6px', 
//                 color: '#856404',
//                 textAlign: 'center'
//               }}>
//                 No classes available. Please create classes first.
//               </div>
//             ) : (
//               <>
//                 <select
//                   id="classId"
//                   name="classId"
//                   value={formData.classId}
//                   onChange={handleInputChange}
//                   style={styles.select}
//                 >
//                   <option value="">Select a class (optional)</option>
//                   {availableClasses.map(cls => (
//                     <option key={cls._id} value={cls._id}>
//                       {cls.name} - {cls.section} {cls.academicYear ? `(${cls.academicYear})` : ''}
//                     </option>
//                   ))}
//                 </select>
//                 {formData.classId && (
//                   <div style={styles.selectedClass}>
//                     <strong>Selected:</strong> {getSelectedClassName()}
//                   </div>
//                 )}
//               </>
//             )}
//             {availableClasses.length > 0 && (
//               <p style={styles.infoText}>
//                 Choose from {availableClasses.length} available classes
//               </p>
//             )}
//           </div>

//           {/* Teaching Subjects */}
//           <div style={styles.formGroup}>
//             <label style={styles.label}>
//               Teaching Subjects <span style={styles.requiredStar}>*</span>
//             </label>
//             <p style={styles.infoText}>
//               Enter the subjects this staff will teach (at least one required)
//             </p>

//             {formData.subjects.map((subject, index) => (
//               <div key={index} style={styles.subjectRow}>
//                 <input
//                   type="text"
//                   value={subject}
//                   onChange={(e) => handleSubjectChange(index, e.target.value)}
//                   placeholder={`Subject ${index + 1} (e.g., Mathematics, Science)`}
//                   style={{...styles.input, flex: 1}}
//                 />
//                 {formData.subjects.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeSubjectField(index)}
//                     style={styles.removeButton}
//                   >
//                     Remove
//                   </button>
//                 )}
//               </div>
//             ))}

//             <button
//               type="button"
//               onClick={addSubjectField}
//               style={styles.addButton}
//             >
//               + Add Another Subject
//             </button>
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             disabled={loading}
//             style={{
//               ...styles.submitBtn,
//               ...(loading && styles.submitBtnDisabled)
//             }}
//           >
//             {loading ? 'Adding Staff Member...' : 'Add Staff Member'}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AddStaff;

import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';

/**
 * AddStaff component for admin to create new staff accounts
 */
const AddStaff = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    staffId: '',
    password: 'staff123',
    subjects: [''],
    classes: [] // ✅ Changed to array to support multiple classes
  });
  const [availableClasses, setAvailableClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [classesLoading, setClassesLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  useEffect(() => {
    fetchAvailableClasses();
  }, []);

  // Fetch available classes for assignment
  const fetchAvailableClasses = async () => {
    setClassesLoading(true);
    try {
      const response = await adminAPI.get('/classes');
      console.log('Classes API Response:', response.data);
      
      let classesData = [];
      if (Array.isArray(response.data)) {
        classesData = response.data;
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        classesData = response.data.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        classesData = response.data.data;
      } else if (response.data?.classes && Array.isArray(response.data.classes)) {
        classesData = response.data.classes;
      }

      console.log('Available classes:', classesData);
      setAvailableClasses(classesData || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setMessage('Failed to load available classes');
      setMessageType('error');
    } finally {
      setClassesLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubjectChange = (index, value) => {
    const newSubjects = [...formData.subjects];
    newSubjects[index] = value;
    setFormData(prev => ({
      ...prev,
      subjects: newSubjects
    }));
  };

  const addSubjectField = () => {
    setFormData(prev => ({
      ...prev,
      subjects: [...prev.subjects, '']
    }));
  };

  const removeSubjectField = (index) => {
    if (formData.subjects.length > 1) {
      const newSubjects = formData.subjects.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        subjects: newSubjects
      }));
    }
  };

  // ✅ FIXED: Handle multiple class selection
  const handleClassChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      classes: selectedOptions
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setMessageType('');

    // Validation
    if (!formData.name.trim()) {
      setMessage('Please enter staff full name');
      setMessageType('error');
      setLoading(false);
      return;
    }

    if (!formData.email.trim()) {
      setMessage('Please enter email address');
      setMessageType('error');
      setLoading(false);
      return;
    }

    if (!formData.staffId.trim()) {
      setMessage('Please enter staff ID');
      setMessageType('error');
      setLoading(false);
      return;
    }

    // Validate subjects (remove empty ones and check if any remain)
    const validSubjects = formData.subjects.filter(subject => subject.trim() !== '');
    if (validSubjects.length === 0) {
      setMessage('Please add at least one teaching subject');
      setMessageType('error');
      setLoading(false);
      return;
    }

    try {
      // ✅ FIXED: Send classes as array and subjects properly
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        staffId: formData.staffId.trim(),
        password: formData.password,
        subjects: validSubjects, // ✅ Send cleaned subjects
        classes: formData.classes // ✅ Send as array
      };

      console.log('🟡 Creating staff with data:', payload);
      
      const response = await adminAPI.post('/staff', payload);
      
      if (response.data.success) {
        setMessage(response.data.message || 'Staff member added successfully!');
        setMessageType('success');
        // Reset form
        setFormData({
          name: '',
          email: '',
          staffId: '',
          password: 'staff123',
          subjects: [''],
          classes: []
        });
        
        // Clear success message after 5 seconds
        setTimeout(() => {
          setMessage('');
        }, 5000);
      } else {
        throw new Error(response.data.message || 'Failed to add staff member');
      }
    } catch (error) {
      console.error('❌ Error adding staff:', error);
      let errorMessage = 'Failed to add staff member';
      
      if (error.response?.status === 400) {
        errorMessage = error.response.data?.message || 'Invalid data provided';
      } else if (error.response?.status === 409) {
        errorMessage = 'Staff ID or email already exists';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message.includes('Network Error')) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // Get selected class names for display
  const getSelectedClassNames = () => {
    if (!formData.classes || formData.classes.length === 0) return [];
    return formData.classes.map(classId => {
      const selectedClass = availableClasses.find(cls => cls._id === classId);
      return selectedClass ? `${selectedClass.name} - ${selectedClass.section}` : '';
    }).filter(Boolean);
  };

  // Inline Styles
  const styles = {
    container: {
      padding: '24px',
      maxWidth: '800px',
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
      marginBottom: '20px'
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
      cursor: 'pointer',
      minHeight: '120px'
    },
    subjectRow: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
      marginBottom: '10px'
    },
    addButton: {
      background: 'transparent',
      border: '2px dashed #007bff',
      color: '#007bff',
      padding: '10px 20px',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    removeButton: {
      background: '#dc3545',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      padding: '8px 12px',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '600'
    },
    submitBtn: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '16px 32px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      width: '100%',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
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
    infoText: {
      fontSize: '13px',
      color: '#6c757d',
      marginTop: '6px',
      fontStyle: 'italic'
    },
    loadingText: {
      padding: '12px',
      textAlign: 'center',
      color: '#666',
      fontStyle: 'italic'
    },
    selectedClasses: {
      marginTop: '10px',
      padding: '10px',
      background: '#e7f3ff',
      border: '1px solid #b3d9ff',
      borderRadius: '6px'
    },
    selectedClassItem: {
      padding: '4px 8px',
      background: '#007bff',
      color: 'white',
      borderRadius: '4px',
      fontSize: '12px',
      margin: '2px',
      display: 'inline-block'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Add New Staff Member</h1>
        <p style={{color: '#6c757d'}}>Create a new staff account with teaching assignments</p>
      </div>

      {/* Message Display */}
      {message && (
        <div style={{
          ...styles.message,
          ...(messageType === 'success' ? styles.successMessage : styles.errorMessage)
        }}>
          {message}
        </div>
      )}

      <div style={styles.card}>
        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="name">
              Name <span style={styles.requiredStar}>*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter staff full name"
              required
              style={styles.input}
              disabled={loading}
            />
          </div>

          {/* Email */}
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="email">
              Email <span style={styles.requiredStar}>*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter staff email address"
              required
              style={styles.input}
              disabled={loading}
            />
          </div>

          {/* Staff ID */}
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="staffId">
              Staff ID <span style={styles.requiredStar}>*</span>
            </label>
            <input
              type="text"
              id="staffId"
              name="staffId"
              value={formData.staffId}
              onChange={handleInputChange}
              placeholder="Enter unique staff ID (e.g., STAFF001)"
              required
              style={styles.input}
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="password">
              Password
            </label>
            <input
              type="text"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              style={styles.input}
              disabled={loading}
            />
            <p style={styles.infoText}>Default password is set to "staff123"</p>
          </div>

          {/* Class Assignment - FIXED for multiple selection */}
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="classes">
              Class Assignment (Multiple Selection)
            </label>
            
            {classesLoading ? (
              <div style={styles.loadingText}>
                Loading available classes...
              </div>
            ) : availableClasses.length === 0 ? (
              <div style={{ 
                padding: '12px', 
                background: '#fff3cd', 
                borderRadius: '6px', 
                color: '#856404',
                textAlign: 'center'
              }}>
                No classes available. Please create classes first.
              </div>
            ) : (
              <>
                <select
                  id="classes"
                  name="classes"
                  multiple
                  value={formData.classes}
                  onChange={handleClassChange}
                  style={styles.select}
                  disabled={loading}
                >
                  {availableClasses.map(cls => (
                    <option key={cls._id} value={cls._id}>
                      {cls.name} - {cls.section} {cls.academicYear ? `(${cls.academicYear})` : ''}
                    </option>
                  ))}
                </select>
                <p style={styles.infoText}>
                  Hold Ctrl/Cmd to select multiple classes
                </p>
                
                {/* Show selected classes */}
                {formData.classes.length > 0 && (
                  <div style={styles.selectedClasses}>
                    <strong>Selected Classes:</strong>
                    {getSelectedClassNames().map((className, index) => (
                      <span key={index} style={styles.selectedClassItem}>
                        {className}
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
            {availableClasses.length > 0 && (
              <p style={styles.infoText}>
                Choose from {availableClasses.length} available classes
              </p>
            )}
          </div>

          {/* Teaching Subjects - FIXED */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Teaching Subjects <span style={styles.requiredStar}>*</span>
            </label>
            <p style={styles.infoText}>
              Enter the subjects this staff will teach (at least one required)
            </p>

            {formData.subjects.map((subject, index) => (
              <div key={index} style={styles.subjectRow}>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => handleSubjectChange(index, e.target.value)}
                  placeholder={`Subject ${index + 1} (e.g., Mathematics, Science)`}
                  style={{...styles.input, flex: 1}}
                  disabled={loading}
                />
                {formData.subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSubjectField(index)}
                    style={styles.removeButton}
                    disabled={loading}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addSubjectField}
              style={styles.addButton}
              disabled={loading}
            >
              + Add Another Subject
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitBtn,
              ...(loading && styles.submitBtnDisabled)
            }}
          >
            {loading ? 'Adding Staff Member...' : 'Add Staff Member'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddStaff;