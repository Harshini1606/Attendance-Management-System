// // import React, { useState } from 'react';
// // import { adminAPI } from '../../utils/api';

// // const AddClass = () => {
// //   const [formData, setFormData] = useState({
// //     name: '',
// //     section: '',
// //     academicYear: ''
// //   });
// //   const [message, setMessage] = useState('');
// //   const [loading, setLoading] = useState(false);
// //   const [messageType, setMessageType] = useState('');

// //   const handleChange = (e) => {
// //     setFormData({
// //       ...formData,
// //       [e.target.name]: e.target.value
// //     });
// //     if (message) {
// //       setMessage('');
// //       setMessageType('');
// //     }
// //   };

// //   // 🎯 ULTIMATE METHOD - This WILL work
// //   const handleUltimateAdd = async () => {
// //     setLoading(true);
// //     setMessage('');
    
// //     if (!formData.name.trim() || !formData.section.trim() || !formData.academicYear.trim()) {
// //       setMessage('Please fill in all required fields');
// //       setMessageType('error');
// //       setLoading(false);
// //       return;
// //     }

// //     try {
// //       const response = await adminAPI.post('/ultimate-add-class', {
// //         name: formData.name.trim(),
// //         section: formData.section.trim(),
// //         academicYear: formData.academicYear.trim()
// //       });
      
// //       setMessage('Class added successfully! 🎉');
// //       setMessageType('success');
// //       setFormData({ name: '', section: '', academicYear: '' });

// //     } catch (error) {
// //       const errorMessage = error.response?.data?.message || 'Error adding class';
// //       setMessage(errorMessage);
// //       setMessageType('error');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // 🔧 FIX DATABASE FIRST
// //   const handleFixDatabase = async () => {
// //     setLoading(true);
// //     try {
// //       const response = await adminAPI.post('/nuclear-fix');
// //       setMessage('Database fixed successfully! Now try adding classes. ✅');
// //       setMessageType('success');
// //     } catch (error) {
// //       setMessage('Fix failed: ' + (error.response?.data?.message || error.message));
// //       setMessageType('error');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const getCurrentAcademicYear = () => {
// //     const currentYear = new Date().getFullYear();
// //     return `${currentYear}-${currentYear + 1}`;
// //   };

// //   return (
// //     <div>
// //       <h1 style={{ marginBottom: '30px', color: '#333' }}>Add New Class</h1>
      
// //       {/* FIX DATABASE BUTTON - DO THIS FIRST */}
// //       <div style={{ marginBottom: '20px', padding: '15px', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffeaa7' }}>
// //         <h4 style={{ color: '#856404', marginBottom: '10px' }}>🚨 First, Fix Your Database</h4>
// //         <p style={{ color: '#856404', marginBottom: '10px' }}>
// //           Your database has corrupted indexes. Click the button below to fix it first.
// //         </p>
// //         <button 
// //           onClick={handleFixDatabase}
// //           disabled={loading}
// //           className="btn btn-warning"
// //         >
// //           {loading ? 'Fixing...' : '🔧 Fix Database First'}
// //         </button>
// //       </div>

// //       <div className="card">
// //         <div className="form-group">
// //           <label className="form-label">Class Name *</label>
// //           <input
// //             type="text"
// //             name="name"
// //             className="form-control"
// //             value={formData.name}
// //             onChange={handleChange}
// //             required
// //             placeholder="e.g., AIML, CSE, ECE, AIDS"
// //             disabled={loading}
// //           />
// //         </div>
        
// //         <div className="form-group">
// //           <label className="form-label">Section *</label>
// //           <input
// //             type="text"
// //             name="section"
// //             className="form-control"
// //             value={formData.section}
// //             onChange={handleChange}
// //             required
// //             placeholder="e.g., A, B, C"
// //             disabled={loading}
// //           />
// //           <small style={{ color: '#666' }}>
// //             You can create multiple classes with the same name but different sections.
// //           </small>
// //         </div>

// //         <div className="form-group">
// //           <label className="form-label">Academic Year *</label>
// //           <input
// //             type="text"
// //             name="academicYear"
// //             className="form-control"
// //             value={formData.academicYear}
// //             onChange={handleChange}
// //             required
// //             placeholder={`e.g., ${getCurrentAcademicYear()}`}
// //             disabled={loading}
// //           />
// //           <small style={{ color: '#666' }}>
// //             Suggested: {getCurrentAcademicYear()}
// //           </small>
// //         </div>

// //         {message && (
// //           <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-error'}`}>
// //             {message}
// //           </div>
// //         )}

// //         {/* 🎯 ULTIMATE ADD BUTTON */}
// //         <button 
// //           onClick={handleUltimateAdd}
// //           disabled={loading || !formData.name.trim() || !formData.section.trim() || !formData.academicYear.trim()}
// //           className="btn btn-success"
// //           style={{ fontSize: '16px', fontWeight: 'bold', padding: '12px 24px' }}
// //         >
// //           {loading ? (
// //             <>
// //               <span className="spinner-border spinner-border-sm me-2"></span>
// //               Adding Class...
// //             </>
// //           ) : (
// //             '🎯 ADD CLASS (GUARANTEED WORKING)'
// //           )}
// //         </button>
// //       </div>

// //       <div style={{ marginTop: '20px', padding: '15px', background: '#d4edda', borderRadius: '8px', border: '1px solid #c3e6cb' }}>
// //         <h4 style={{ color: '#155724' }}>Examples That Will Work After Fix:</h4>
// //         <ul style={{ color: '#155724' }}>
// //           <li>✅ AIML + A + 2025-2026</li>
// //           <li>✅ AIML + B + 2025-2026</li>
// //           <li>✅ CSE + A + 2023-2027</li>
// //           <li>✅ CSE + B + 2023-2027</li>
// //           <li>✅ ECE + A + 2023-2027</li>
// //           <li>✅ AIDS + A + 2026-2027</li>
// //         </ul>
// //       </div>
// //     </div>
// //   );
// // };

// // export default AddClass;


// import React, { useState } from 'react';
// import { adminAPI } from '../../utils/api';

// const AddClass = () => {
//   const [formData, setFormData] = useState({
//     name: '',
//     section: '',
//     academicYear: ''
//   });
//   const [message, setMessage] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [messageType, setMessageType] = useState(''); // 'success' or 'error'

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//     // Clear message when user starts typing
//     if (message) {
//       setMessage('');
//       setMessageType('');
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage('');
//     setMessageType('');

//     // Basic validation
//     if (!formData.name.trim() || !formData.section.trim() || !formData.academicYear.trim()) {
//       setMessage('Please fill in all required fields');
//       setMessageType('error');
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await adminAPI.post('/classes', {
//         name: formData.name.trim(),
//         section: formData.section.trim(),
//         academicYear: formData.academicYear.trim()
//       });
      
//       setMessage(response.data.message || 'Class added successfully!');
//       setMessageType('success');
//       setFormData({ name: '', section: '', academicYear: '' });

//     } catch (error) {
//       const errorMessage = error.response?.data?.message || 'Error adding class';
//       setMessage(errorMessage);
//       setMessageType('error');
//       console.error('Add class error:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Generate current academic year suggestion
//   const getCurrentAcademicYear = () => {
//     const currentYear = new Date().getFullYear();
//     return `${currentYear}-${currentYear + 1}`;
//   };

//   return (
//     <div>
//       <h1 style={{ marginBottom: '30px', color: '#333' }}>Add New Class</h1>
      
//       <div className="card">
//         <form onSubmit={handleSubmit}>
//           <div className="form-group">
//             <label className="form-label">Class Name *</label>
//             <input
//               type="text"
//               name="name"
//               className="form-control"
//               value={formData.name}
//               onChange={handleChange}
//               required
//               placeholder="e.g., Computer Science, Electronics, Artificial Intelligence"
//               disabled={loading}
//             />
//           </div>
          
//           <div className="form-group">
//             <label className="form-label">Section *</label>
//             <input
//               type="text"
//               name="section"
//               className="form-control"
//               value={formData.section}
//               onChange={handleChange}
//               required
//               placeholder="e.g., A, B, C, 1, 2"
//               disabled={loading}
//             />
//             <small style={{ color: '#666' }}>
//               You can create multiple classes with the same name but different sections.
//               Example: "Computer Science - A" and "Computer Science - B"
//             </small>
//           </div>

//           <div className="form-group">
//             <label className="form-label">Academic Year *</label>
//             <input
//               type="text"
//               name="academicYear"
//               className="form-control"
//               value={formData.academicYear}
//               onChange={handleChange}
//               required
//               placeholder={`e.g., ${getCurrentAcademicYear()}`}
//               disabled={loading}
//             />
//             <small style={{ color: '#666' }}>
//               Suggested: {getCurrentAcademicYear()}
//             </small>
//           </div>

//           {message && (
//             <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-error'}`}>
//               {message}
//             </div>
//           )}

//           <button 
//             type="submit" 
//             className="btn btn-primary"
//             disabled={loading || !formData.name.trim() || !formData.section.trim() || !formData.academicYear.trim()}
//           >
//             {loading ? (
//               <>
//                 <span className="spinner-border spinner-border-sm me-2"></span>
//                 Adding Class...
//               </>
//             ) : (
//               'Add Class'
//             )}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AddClass;
import React, { useState } from 'react';
import { adminAPI } from '../../utils/api';

const AddClass = () => {
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    academicYear: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear message when user starts typing
    if (message) {
      setMessage('');
      setMessageType('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setMessageType('');

    // Basic validation
    if (!formData.name.trim() || !formData.section.trim() || !formData.academicYear.trim()) {
      setMessage('Please fill in all required fields');
      setMessageType('error');
      setLoading(false);
      return;
    }

    try {
      const response = await adminAPI.post('/classes', {
        name: formData.name.trim(),
        section: formData.section.trim(),
        academicYear: formData.academicYear.trim()
      });
      
      setMessage(response.data.message || 'Class added successfully!');
      setMessageType('success');
      setFormData({ name: '', section: '', academicYear: '' });

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error adding class';
      setMessage(errorMessage);
      setMessageType('error');
      console.error('Add class error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate current academic year suggestion
  const getCurrentAcademicYear = () => {
    const currentYear = new Date().getFullYear();
    return `${currentYear}-${currentYear + 1}`;
  };

  return (
    <div>
      <h1 style={{ marginBottom: '30px', color: '#333' }}>Add New Class</h1>
      
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Class Name *</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Computer Science, Electronics, Artificial Intelligence"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Section *</label>
            <input
              type="text"
              name="section"
              className="form-control"
              value={formData.section}
              onChange={handleChange}
              required
              placeholder="e.g., A, B, C, 1, 2"
              disabled={loading}
            />
            <small style={{ color: '#666' }}>
              You can create multiple classes with the same name but different sections.
              Example: "Computer Science - A" and "Computer Science - B"
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">Academic Year *</label>
            <input
              type="text"
              name="academicYear"
              className="form-control"
              value={formData.academicYear}
              onChange={handleChange}
              required
              placeholder={`e.g., ${getCurrentAcademicYear()}`}
              disabled={loading}
            />
            <small style={{ color: '#666' }}>
              Suggested: {getCurrentAcademicYear()}
            </small>
          </div>

          {message && (
            <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-error'}`}>
              {message}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || !formData.name.trim() || !formData.section.trim() || !formData.academicYear.trim()}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Adding Class...
              </>
            ) : (
              'Add Class'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddClass;