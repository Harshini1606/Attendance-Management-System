const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, restrictTo } = require('../middleware/auth');
const {
    scanQR,
    getStudentDashboard,
    getAttendanceHistory,
    scanQRFromFile
} = require('../controllers/studentController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/';
        // Create uploads directory if it doesn't exist
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Generate unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'qr-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Check if file is an image
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 1 // Only one file
    }
});

// Apply authentication to all routes
router.use(protect, restrictTo('student'));

// Student dashboard
router.get('/dashboard', getStudentDashboard);

// QR Code scanning routes
router.post('/scan-qr', scanQR); // For direct QR data
router.post('/scan-qr-file', upload.single('qrImage'), scanQRFromFile); // For file uploads

// Attendance history
router.get('/attendance-history', getAttendanceHistory);

module.exports = router;