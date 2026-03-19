const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Dashboard routes
router.get('/dashboard', adminController.getDashboardStats);

// Class management routes
router.post('/classes', adminController.addClass);
router.get('/classes', adminController.getClasses);
router.get('/classes/available', adminController.getAvailableClasses);

// Staff management routes
router.post('/staff', adminController.addStaff);
router.get('/staff', adminController.getStaff);

// Student management routes
router.get('/students', adminController.getStudents);

// Subject management routes
router.get('/subjects', adminController.getSubjects);
router.post('/subjects', adminController.addSubject);
router.put('/subjects/:subjectId', adminController.updateSubject);
router.post('/subjects/assign-classes', adminController.assignClassesToSubject);

// Attendance reports
router.get('/reports', adminController.getAttendanceReport);

// Assignment routes
router.post('/assign-staff-class', adminController.assignStaffToClass);
router.post('/assign-subject-staff', adminController.assignSubjectToStaff);

// Nuclear fix and debug routes
router.post('/nuclear-fix', adminController.nuclearFix);
router.post('/ultimate-add-class', adminController.ultimateAddClass);
router.get('/debug-classes', adminController.debugClasses);
router.get('/debug-staff', adminController.debugStaff);

// Cleanup and delete routes
router.delete('/cleanup-classes', adminController.cleanupClasses);
router.delete('/classes/:classId', adminController.deleteClass);
router.delete('/staff/:staffId', adminController.deleteStaff);
router.delete('/subjects/:subjectId', adminController.deleteSubject);

module.exports = router;