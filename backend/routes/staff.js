const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const staffController = require('../controllers/staffController');

// 🔐 Protect all staff routes and restrict to 'staff' role
router.use(protect, restrictTo('staff'));

// 📊 Staff dashboard overview
router.get('/dashboard', staffController.getStaffDashboard);

// 👩‍🎓 Student Management - STAFF CAN ENROLL STUDENTS
router.post('/enroll-student', staffController.enrollStudent);

// 📷 Generate QR code for attendance
router.post('/generate-qr', staffController.generateQR);

// 📅 View attendance report
router.get('/attendance-report', staffController.getAttendanceReport);

// 👨‍🎓 View students in assigned classes
router.get('/students', staffController.getStudentsByClass);

// 📘 View subjects assigned to staff
router.get('/subjects', staffController.getMySubjects);

// 🏫 View classes assigned to staff
router.get('/classes', staffController.getClasses);

module.exports = router;