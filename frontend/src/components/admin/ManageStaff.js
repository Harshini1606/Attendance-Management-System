// import React, { useState, useEffect } from 'react';
// import { adminAPI } from '../../utils/api';

// /**
//  * ManageStaff component for admin to view staff members
//  */
// const ManageStaff = () => {
//   const [staff, setStaff] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState('');

//   useEffect(() => {
//     fetchStaff();
//   }, []);

//   const fetchStaff = async () => {
//     setLoading(true);
//     setMessage('');
    
//     try {
//       const response = await adminAPI.get('/staff');
//       console.log('Staff API Response:', response.data);
      
//       let staffData = [];
//       if (Array.isArray(response.data)) {
//         staffData = response.data;
//       } else if (response.data?.success && Array.isArray(response.data.data)) {
//         staffData = response.data.data;
//       } else if (response.data?.data && Array.isArray(response.data.data)) {
//         staffData = response.data.data;
//       } else if (response.data?.staff && Array.isArray(response.data.staff)) {
//         staffData = response.data.staff;
//       }

//       console.log('Processed staff data:', staffData);
//       setStaff(staffData || []);
//     } catch (error) {
//       console.error('Error fetching staff:', error);
//       setMessage('Failed to load staff data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Helper functions to format data
//   const getClassesDisplay = (staffMember) => {
//     // If classes is the string "No classes assigned", show as no classes
//     if (staffMember.classes === "No classes assigned") {
//       return 'No classes assigned';
//     }
    
//     // If classes is completely missing or null/undefined
//     if (staffMember.classes == null) {
//       return 'No classes assigned';
//     }
    
//     // If classes is an empty string
//     if (typeof staffMember.classes === 'string' && staffMember.classes.trim() === '') {
//       return 'No classes assigned';
//     }
    
//     // If classes is a non-empty string (like "CSE-A")
//     if (typeof staffMember.classes === 'string') {
//       return staffMember.classes;
//     }
    
//     // If classes is an array
//     if (Array.isArray(staffMember.classes)) {
//       if (staffMember.classes.length === 0) {
//         return 'No classes assigned';
//       }
      
//       // If it's an array of class objects with name property
//       if (staffMember.classes[0] && typeof staffMember.classes[0] === 'object' && staffMember.classes[0].name) {
//         const classNames = staffMember.classes.map(cls => cls.name).filter(Boolean);
//         return classNames.length > 0 ? classNames.join(', ') : 'No classes assigned';
//       }
      
//       // If it's an array of class objects with className property
//       if (staffMember.classes[0] && typeof staffMember.classes[0] === 'object' && staffMember.classes[0].className) {
//         const classNames = staffMember.classes.map(cls => cls.className).filter(Boolean);
//         return classNames.length > 0 ? classNames.join(', ') : 'No classes assigned';
//       }
      
//       // If it's an array of class IDs or strings
//       if (typeof staffMember.classes[0] === 'string') {
//         return staffMember.classes.filter(Boolean).join(', ');
//       }
//     }
    
//     // If classes is a single object
//     if (typeof staffMember.classes === 'object' && staffMember.classes !== null) {
//       return staffMember.classes.name || staffMember.classes.className || 'Class assigned';
//     }
    
//     return 'No classes assigned';
//   };

//   const getSubjectsDisplay = (staffMember) => {
//     if (!staffMember.subjects || staffMember.subjects.length === 0) {
//       return 'No subjects assigned';
//     }
    
//     if (Array.isArray(staffMember.subjects)) {
//       // If it's an array of subject objects
//       if (staffMember.subjects.length > 0 && typeof staffMember.subjects[0] === 'object') {
//         const subjectNames = staffMember.subjects.map(subject => 
//           subject.name || subject.subjectName || 'Unknown Subject'
//         ).filter(Boolean);
//         return subjectNames.length > 0 ? subjectNames.join(', ') : 'No subjects assigned';
//       }
//       // If it's an array of subject names (strings)
//       else if (staffMember.subjects.length > 0 && typeof staffMember.subjects[0] === 'string') {
//         return staffMember.subjects.filter(Boolean).join(', ') || 'No subjects assigned';
//       }
//     }
    
//     // If subjects is a single object
//     if (staffMember.subjects && typeof staffMember.subjects === 'object') {
//       return staffMember.subjects.name || staffMember.subjects.subjectName || 'Unknown Subject';
//     }
    
//     return 'No subjects assigned';
//   };

//   const getInitial = (name) => {
//     if (!name) return 'S';
//     return name.charAt(0).toUpperCase();
//   };

//   // Inline Styles
//   const styles = {
//     container: {
//       padding: '24px',
//       fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
//     },
//     header: {
//       display: 'flex',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//       marginBottom: '24px',
//       flexWrap: 'wrap',
//       gap: '15px'
//     },
//     title: {
//       fontSize: '28px',
//       fontWeight: '700',
//       color: '#2c3e50',
//       margin: 0
//     },
//     refreshButton: {
//       background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//       color: 'white',
//       border: 'none',
//       borderRadius: '8px',
//       padding: '10px 20px',
//       fontSize: '14px',
//       fontWeight: '600',
//       cursor: 'pointer',
//       display: 'flex',
//       alignItems: 'center',
//       gap: '8px',
//       transition: 'all 0.3s ease'
//     },
//     statsCard: {
//       background: 'white',
//       borderRadius: '12px',
//       boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
//       padding: '20px',
//       border: '1px solid #e9ecef',
//       marginBottom: '24px',
//       textAlign: 'center'
//     },
//     statsNumber: {
//       fontSize: '2rem',
//       fontWeight: 'bold',
//       color: '#2c3e50',
//       margin: '0'
//     },
//     statsLabel: {
//       fontSize: '0.9rem',
//       color: '#6c757d',
//       margin: '5px 0 0 0'
//     },
//     card: {
//       background: 'white',
//       borderRadius: '12px',
//       boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
//       padding: '24px',
//       border: '1px solid #e9ecef'
//     },
//     table: {
//       width: '100%',
//       borderCollapse: 'collapse'
//     },
//     tableHeader: {
//       backgroundColor: '#f8f9fa',
//       borderBottom: '2px solid #e9ecef',
//       padding: '12px 16px',
//       textAlign: 'left',
//       fontWeight: '600',
//       color: '#495057',
//       fontSize: '14px',
//       textTransform: 'uppercase',
//       letterSpacing: '0.5px'
//     },
//     tableCell: {
//       padding: '16px',
//       borderBottom: '1px solid #e9ecef',
//       verticalAlign: 'top'
//     },
//     staffAvatar: {
//       width: '40px',
//       height: '40px',
//       borderRadius: '50%',
//       backgroundColor: '#667eea',
//       color: 'white',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       fontWeight: 'bold',
//       fontSize: '16px',
//       marginRight: '12px'
//     },
//     staffInfo: {
//       display: 'flex',
//       alignItems: 'center'
//     },
//     staffName: {
//       fontWeight: '600',
//       color: '#2c3e50',
//       margin: '0 0 4px 0'
//     },
//     staffEmail: {
//       color: '#6c757d',
//       fontSize: '14px',
//       margin: '0'
//     },
//     message: {
//       padding: '16px',
//       borderRadius: '8px',
//       marginBottom: '20px',
//       textAlign: 'center',
//       fontWeight: '500'
//     },
//     errorMessage: {
//       background: '#f8d7da',
//       color: '#721c24',
//       border: '1px solid #f5c6cb'
//     },
//     loadingSpinner: {
//       display: 'flex',
//       justifyContent: 'center',
//       alignItems: 'center',
//       padding: '40px',
//       color: '#666'
//     }
//   };

//   return (
//     <div style={styles.container}>
//       {/* Header */}
//       <div style={styles.header}>
//         <h1 style={styles.title}>Manage Staff</h1>
//         <button 
//           onClick={fetchStaff}
//           disabled={loading}
//           style={styles.refreshButton}
//         >
//           <span>🔄</span>
//           Refresh
//         </button>
//       </div>

//       {/* Message Display */}
//       {message && (
//         <div style={{
//           ...styles.message,
//           ...styles.errorMessage
//         }}>
//           {message}
//         </div>
//       )}

//       {/* Stats Card */}
//       <div style={styles.statsCard}>
//         <h2 style={styles.statsNumber}>{staff.length}</h2>
//         <p style={styles.statsLabel}>Total Staff</p>
//       </div>

//       {/* Staff Table */}
//       <div style={styles.card}>
//         {loading ? (
//           <div style={styles.loadingSpinner}>
//             <div className="spinner"></div>
//             <span style={{ marginLeft: '10px' }}>Loading staff data...</span>
//           </div>
//         ) : staff.length === 0 ? (
//           <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
//             <p>No staff members found.</p>
//           </div>
//         ) : (
//           <div style={{ overflowX: 'auto' }}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.tableHeader}>Name</th>
//                   <th style={styles.tableHeader}>Email</th>
//                   <th style={styles.tableHeader}>Staff ID</th>
//                   <th style={styles.tableHeader}>Classes</th>
//                   <th style={styles.tableHeader}>Subjects</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {staff.map((staffMember) => (
//                   <tr key={staffMember._id}>
//                     <td style={styles.tableCell}>
//                       <div style={styles.staffInfo}>
//                         <div style={styles.staffAvatar}>
//                           {getInitial(staffMember.name)}
//                         </div>
//                         <div>
//                           <h4 style={styles.staffName}>{staffMember.name}</h4>
//                           <p style={styles.staffEmail}>{staffMember.email}</p>
//                         </div>
//                       </div>
//                     </td>
//                     <td style={styles.tableCell}>
//                       {staffMember.email}
//                     </td>
//                     <td style={styles.tableCell}>
//                       {staffMember.staffId}
//                     </td>
//                     <td style={styles.tableCell}>
//                       {getClassesDisplay(staffMember)}
//                     </td>
//                     <td style={styles.tableCell}>
//                       {getSubjectsDisplay(staffMember)}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ManageStaff;

import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';

/**
 * ManageStaff component for admin to view staff members
 */
const ManageStaff = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const response = await adminAPI.get('/staff');
      console.log('Staff API Response:', response.data);
      
      let staffData = [];
      if (Array.isArray(response.data)) {
        staffData = response.data;
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        staffData = response.data.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        staffData = response.data.data;
      } else if (response.data?.staff && Array.isArray(response.data.staff)) {
        staffData = response.data.staff;
      }

      console.log('Processed staff data:', staffData);
      setStaff(staffData || []);
    } catch (error) {
      console.error('Error fetching staff:', error);
      setMessage('Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get staff avatar initial
  const getInitial = (name) => {
    if (!name) return 'S';
    return name.charAt(0).toUpperCase();
  };

  // Inline Styles
  const styles = {
    container: {
      padding: '24px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '15px'
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#2c3e50',
      margin: 0
    },
    refreshButton: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.3s ease'
    },
    statsCard: {
      background: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      padding: '20px',
      border: '1px solid #e9ecef',
      marginBottom: '24px',
      textAlign: 'center'
    },
    statsNumber: {
      fontSize: '2rem',
      fontWeight: 'bold',
      color: '#2c3e50',
      margin: '0'
    },
    statsLabel: {
      fontSize: '0.9rem',
      color: '#6c757d',
      margin: '5px 0 0 0'
    },
    card: {
      background: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      padding: '24px',
      border: '1px solid #e9ecef'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    tableHeader: {
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #e9ecef',
      padding: '12px 16px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#495057',
      fontSize: '14px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    tableCell: {
      padding: '16px',
      borderBottom: '1px solid #e9ecef',
      verticalAlign: 'top'
    },
    staffAvatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: '#667eea',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: '16px',
      marginRight: '12px'
    },
    staffInfo: {
      display: 'flex',
      alignItems: 'center'
    },
    staffName: {
      fontWeight: '600',
      color: '#2c3e50',
      margin: '0 0 4px 0'
    },
    staffEmail: {
      color: '#6c757d',
      fontSize: '14px',
      margin: '0'
    },
    message: {
      padding: '16px',
      borderRadius: '8px',
      marginBottom: '20px',
      textAlign: 'center',
      fontWeight: '500'
    },
    errorMessage: {
      background: '#f8d7da',
      color: '#721c24',
      border: '1px solid #f5c6cb'
    },
    loadingSpinner: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px',
      color: '#666'
    },
    subjectBadge: {
      display: 'inline-block',
      background: '#e7f3ff',
      color: '#007bff',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      margin: '2px',
      border: '1px solid #b3d9ff'
    },
    classBadge: {
      display: 'inline-block',
      background: '#d4edda',
      color: '#155724',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      margin: '2px',
      border: '1px solid #c3e6cb'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Manage Staff</h1>
        <button 
          onClick={fetchStaff}
          disabled={loading}
          style={styles.refreshButton}
        >
          <span>🔄</span>
          Refresh
        </button>
      </div>

      {/* Message Display */}
      {message && (
        <div style={{
          ...styles.message,
          ...styles.errorMessage
        }}>
          {message}
        </div>
      )}

      {/* Stats Card */}
      <div style={styles.statsCard}>
        <h2 style={styles.statsNumber}>{staff.length}</h2>
        <p style={styles.statsLabel}>Total Staff Members</p>
      </div>

      {/* Staff Table */}
      <div style={styles.card}>
        {loading ? (
          <div style={styles.loadingSpinner}>
            <div className="spinner"></div>
            <span style={{ marginLeft: '10px' }}>Loading staff data...</span>
          </div>
        ) : staff.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <p>No staff members found.</p>
            <button 
              onClick={fetchStaff}
              style={styles.refreshButton}
            >
              Try Again
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>Staff Member</th>
                  <th style={styles.tableHeader}>Staff ID</th>
                  <th style={styles.tableHeader}>Email</th>
                  <th style={styles.tableHeader}>Assigned Classes</th>
                  <th style={styles.tableHeader}>Teaching Subjects</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((staffMember) => (
                  <tr key={staffMember._id}>
                    <td style={styles.tableCell}>
                      <div style={styles.staffInfo}>
                        <div style={styles.staffAvatar}>
                          {getInitial(staffMember.name)}
                        </div>
                        <div>
                          <h4 style={styles.staffName}>{staffMember.name}</h4>
                          <p style={styles.staffEmail}>{staffMember.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={styles.tableCell}>
                      <strong>{staffMember.staffId}</strong>
                    </td>
                    <td style={styles.tableCell}>
                      {staffMember.email}
                    </td>
                    <td style={styles.tableCell}>
                      {staffMember.classes && staffMember.classes !== 'No classes assigned' ? (
                        <div>
                          {staffMember.classes.split(', ').map((cls, index) => (
                            <span key={index} style={styles.classBadge}>
                              {cls}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: '#6c757d', fontStyle: 'italic' }}>
                          No classes assigned
                        </span>
                      )}
                    </td>
                    <td style={styles.tableCell}>
                      {staffMember.subjects && staffMember.subjects !== 'No subjects assigned' ? (
                        <div>
                          {staffMember.subjects.split(', ').map((subject, index) => (
                            <span key={index} style={styles.subjectBadge}>
                              {subject}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: '#6c757d', fontStyle: 'italic' }}>
                          No subjects assigned
                        </span>
                      )}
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

export default ManageStaff;