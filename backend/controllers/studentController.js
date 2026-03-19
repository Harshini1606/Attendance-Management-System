const User = require('../models/User');
const QRCode = require('../models/QRCode');
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const Class = require('../models/Class');
const fs = require('fs');
const path = require('path');

// Try to require the QR processing libraries with fallback
let jimp, jsQR;
try {
    jimp = require('jimp');
    jsQR = require('jsqr');
    console.log('✅ QR processing libraries loaded successfully');
} catch (error) {
    console.log('⚠️ QR processing libraries not available, using fallback');
    jimp = null;
    jsQR = null;
}

// QR decoding helper function
const decodeQRFromImage = async (imagePath) => {
    if (!jimp || !jsQR) {
        console.log('❌ QR processing libraries not available');
        return null;
    }

    try {
        console.log('🟡 Reading image for QR decoding:', imagePath);
        
        // Read image with Jimp
        const image = await jimp.read(imagePath);
        
        // Get image dimensions
        const { width, height, data } = image.bitmap;
        console.log('🟡 Image dimensions:', width, 'x', height);
        
        // Convert to grayscale for better QR detection
        image.grayscale();
        
        // Convert to Uint8ClampedArray for jsQR
        const imageData = new Uint8ClampedArray(data);
        
        // Decode QR code
        const decoded = jsQR(imageData, width, height);
        
        if (decoded) {
            console.log('✅ QR code decoded successfully');
            console.log('🟡 Decoded data length:', decoded.data.length);
            return decoded.data;
        } else {
            console.log('❌ No QR code found in image');
            return null;
        }
    } catch (error) {
        console.error('🔴 QR decoding error:', error);
        return null;
    }
};

const studentController = {
    scanQR: async (req, res) => {
        try {
            const { qrData } = req.body;
            const studentId = req.user.id;

            console.log('🟡 QR Scan Request Received');
            console.log('🟡 Student ID:', studentId);

            if (!qrData) {
                return res.status(400).json({ message: 'QR data is required' });
            }

            let qrInfo;
            try {
                qrInfo = JSON.parse(qrData);
                console.log('✅ Successfully parsed QR data:', qrInfo);
            } catch (parseError) {
                console.error('❌ QR Parse Error:', parseError);
                return res.status(400).json({ 
                    message: 'Invalid QR code format. Please scan a valid attendance QR code.' 
                });
            }

            // Extract data
            let subjectId, classId, date, staffId;

            if (qrInfo.type === 'attendance') {
                subjectId = qrInfo.subjectId;
                classId = qrInfo.classId;
                date = qrInfo.date;
                staffId = qrInfo.staffId;
            } else {
                subjectId = qrInfo.subjectId;
                classId = qrInfo.classId;
                date = qrInfo.date;
                staffId = qrInfo.staffId;
            }

            console.log('🟡 Extracted data:', { subjectId, classId, date, staffId });

            // Validate required fields
            if (!subjectId || !classId || !date || !staffId) {
                return res.status(400).json({ 
                    message: 'Invalid QR code: Missing required information.' 
                });
            }

            // Verify QR code exists and is active
            const qrCode = await QRCode.findOne({
                qrData: qrData,
                expiresAt: { $gt: new Date() }
            });

            if (!qrCode) {
                console.log('❌ QR code not found in database');
                return res.status(400).json({ 
                    message: 'Invalid or expired QR code. Please ask your teacher to generate a new one.' 
                });
            }

            console.log('✅ QR code validated in database');

            // Check if student exists
            const student = await User.findById(studentId);
            if (!student) {
                return res.status(400).json({ message: 'Student not found' });
            }

            // Check if student is in the correct class
            if (!student.class || student.class.toString() !== classId) {
                return res.status(403).json({ 
                    message: 'You are not enrolled in this class. Please contact your teacher.' 
                });
            }

            // Parse the date
            const attendanceDate = new Date(date);
            const startOfDay = new Date(attendanceDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(attendanceDate);
            endOfDay.setHours(23, 59, 59, 999);

            // Check if attendance already marked
            const existingAttendance = await Attendance.findOne({
                student: studentId,
                subject: subjectId,
                date: {
                    $gte: startOfDay,
                    $lte: endOfDay
                }
            });

            if (existingAttendance) {
                return res.status(400).json({ 
                    message: 'Attendance already marked for this subject today.' 
                });
            }

            // Verify subject exists
            const subject = await Subject.findById(subjectId);
            if (!subject) {
                return res.status(400).json({ message: 'Subject not found' });
            }

            // Create attendance record
            const attendance = new Attendance({
                student: studentId,
                subject: subjectId,
                class: classId,
                date: attendanceDate,
                status: 'present',
                qrCode: qrCode._id,
                scannedAt: new Date()
            });

            await attendance.save();

            console.log('✅ Attendance marked successfully!');

            res.json({
                message: 'Attendance marked successfully!',
                subject: subject.name,
                status: 'present',
                date: attendanceDate.toISOString().split('T')[0],
                timestamp: new Date()
            });

        } catch (error) {
            console.error('🔴 QR scan error:', error);
            res.status(500).json({ 
                message: 'Error scanning QR code: ' + error.message 
            });
        }
    },

    scanQRFromFile: async (req, res) => {
        let tempFilePath = null;
        
        try {
            const studentId = req.user.id;

            if (!req.file) {
                return res.status(400).json({ message: 'No file uploaded' });
            }

            console.log('🟡 File upload received:', req.file.originalname);
            tempFilePath = req.file.path;

            // Check if QR processing libraries are available
            if (!jimp || !jsQR) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                
                return res.status(501).json({ 
                    message: 'QR code image scanning is currently being improved. Please use the camera scanner for now.',
                    technicalInfo: 'QR processing libraries not available on server'
                });
            }

            // Validate file type
            const validMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!validMimeTypes.includes(req.file.mimetype)) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'Invalid file type. Please upload JPG, PNG, GIF, or WebP images.' 
                });
            }

            // Validate file size (5MB max)
            if (req.file.size > 5 * 1024 * 1024) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'File size too large. Please upload an image smaller than 5MB.' 
                });
            }

            console.log('🟡 Starting QR code decoding from image...');
            
            // Decode QR code from image
            const qrData = await decodeQRFromImage(tempFilePath);
            
            if (!qrData) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'No QR code found in the image. Please ensure the QR code is clear and visible.' 
                });
            }

            console.log('✅ QR data extracted from image');

            // Parse the QR data
            let qrInfo;
            try {
                qrInfo = JSON.parse(qrData);
                console.log('🟡 Parsed QR info from image:', qrInfo);
            } catch (parseError) {
                console.error('❌ QR data parse error from image:', parseError);
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'Invalid QR code format in image.' 
                });
            }

            // Extract data
            let subjectId, classId, date, staffId;

            if (qrInfo.type === 'attendance') {
                subjectId = qrInfo.subjectId;
                classId = qrInfo.classId;
                date = qrInfo.date;
                staffId = qrInfo.staffId;
            } else {
                subjectId = qrInfo.subjectId;
                classId = qrInfo.classId;
                date = qrInfo.date;
                staffId = qrInfo.staffId;
            }

            // Validate required fields
            if (!subjectId || !classId || !date || !staffId) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'Invalid QR code in image: Missing required information.' 
                });
            }

            // Verify QR code exists and is active
            const qrCode = await QRCode.findOne({
                qrData: qrData,
                expiresAt: { $gt: new Date() }
            });

            if (!qrCode) {
                console.log('❌ QR code from image not found in database');
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'Invalid or expired QR code in image.' 
                });
            }

            console.log('✅ QR code validated in database');

            // Check if student exists
            const student = await User.findById(studentId);
            if (!student) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ message: 'Student not found' });
            }

            // Check if student is in the correct class
            if (!student.class || student.class.toString() !== classId) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(403).json({ 
                    message: 'You are not enrolled in this class.' 
                });
            }

            // Parse the date
            const attendanceDate = new Date(date);
            const startOfDay = new Date(attendanceDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(attendanceDate);
            endOfDay.setHours(23, 59, 59, 999);

            // Check if attendance already marked
            const existingAttendance = await Attendance.findOne({
                student: studentId,
                subject: subjectId,
                date: {
                    $gte: startOfDay,
                    $lte: endOfDay
                }
            });

            if (existingAttendance) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ 
                    message: 'Attendance already marked for this subject today.' 
                });
            }

            // Verify subject exists
            const subject = await Subject.findById(subjectId);
            if (!subject) {
                // Clean up the file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                return res.status(400).json({ message: 'Subject not found' });
            }

            // Create attendance record
            const attendance = new Attendance({
                student: studentId,
                subject: subjectId,
                class: classId,
                date: attendanceDate,
                status: 'present',
                qrCode: qrCode._id,
                scannedAt: new Date(),
                scanMethod: 'file_upload'
            });

            await attendance.save();

            console.log('✅ Attendance marked successfully from file upload!');

            res.json({
                message: 'Attendance marked successfully from uploaded image! 🎉',
                subject: subject.name,
                status: 'present',
                date: attendanceDate.toISOString().split('T')[0],
                timestamp: new Date(),
                scanMethod: 'file'
            });

        } catch (error) {
            console.error('🔴 File scan error:', error);
            
            // Clean up file if it exists
            if (tempFilePath && fs.existsSync(tempFilePath)) {
                try {
                    fs.unlinkSync(tempFilePath);
                } catch (cleanupError) {
                    console.error('File cleanup error:', cleanupError);
                }
            }
            
            let errorMessage = 'Error processing QR image';
            if (error.message.includes('Cannot find module')) {
                errorMessage = 'QR processing libraries not installed on server.';
            }
            
            res.status(500).json({ 
                message: errorMessage 
            });
        }
    },

getStudentDashboard: async (req, res) => {
    try {
        const studentId = req.user.id;
        
        const student = await User.findById(studentId).populate('class');
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Get today's attendance
        const todayAttendance = await Attendance.find({
            student: studentId,
            date: { $gte: today, $lt: tomorrow }
        }).populate('subject');

        // Get ALL attendance records to calculate proper statistics
        const allAttendance = await Attendance.find({
            student: studentId
        });

        // Calculate proper statistics
        const totalAttendance = allAttendance.length;
        const presentDays = allAttendance.filter(att => att.status === 'present').length;
        
        // Calculate attendance percentage based on present days vs total attendance
        const attendancePercentage = totalAttendance > 0 ? 
            Math.round((presentDays / totalAttendance) * 100) : 0;

        res.json({
            success: true,
            data: {
                student: {
                    name: student.name,
                    studentId: student.studentId,
                    class: student.class
                },
                todayAttendance: todayAttendance.length > 0 ? todayAttendance.map(att => ({
                    subject: att.subject?.name,
                    time: att.scannedAt,
                    status: att.status
                })) : null,
                stats: {
                    totalAttendance,
                    presentDays,
                    attendancePercentage
                }
            }
        });
    } catch (error) {
        console.error('🔴 Student dashboard error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error', 
            error: error.message 
        });
    }
},

    getAttendanceHistory: async (req, res) => {
        try {
            const studentId = req.user.id;
            const { startDate, endDate } = req.query;

            let query = { student: studentId };

            if (startDate && endDate) {
                query.date = {
                    $gte: new Date(startDate),
                    $lte: new Date(endDate)
                };
            }

            const attendance = await Attendance.find(query)
                .populate('subject')
                .populate('class')
                .sort({ date: -1, scannedAt: -1 });

            res.json(attendance);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching attendance history', error: error.message });
        }
    }
};

module.exports = studentController;