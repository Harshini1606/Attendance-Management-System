const User = require('../models/User');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');
const QRCode = require('../models/QRCode');
const qr = require('qr-image');

const staffController = {
    getStaffDashboard: async (req, res) => {
        try {
            const staffId = req.user.id;
            
            // Get subjects with classes assigned to this staff
            const subjects = await Subject.find({ 
                staff: staffId,
                classes: { $exists: true, $not: { $size: 0 } }
            }).populate('classes');
            
            // Get all class IDs from subjects
            const classIds = [];
            subjects.forEach(subject => {
                subject.classes.forEach(cls => {
                    if (cls && !classIds.includes(cls._id.toString())) {
                        classIds.push(cls._id);
                    }
                });
            });
            
            const totalStudents = await User.countDocuments({ 
                role: 'student', 
                class: { $in: classIds } 
            });
            
            const totalSubjects = subjects.length;
            const totalClasses = classIds.length;

            const today = new Date();
            const todayAttendance = await Attendance.countDocuments({ 
                date: { 
                    $gte: new Date().setHours(0,0,0,0),
                    $lt: new Date().setHours(23,59,59,999)
                },
                subject: { $in: subjects.map(s => s._id) }
            });

            res.status(200).json({
                totalStudents,
                totalSubjects,
                totalClasses,
                todayAttendance
            });
        } catch (error) {
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    },

enrollStudent: async (req, res) => {
    try {
        const { name, email, password, studentId, classId } = req.body;
        const staffId = req.user.id;

        console.log('🟡 Staff enrolling student:', { name, email, studentId, classId, staffId });

        // Validate required fields
        if (!name || !email || !password || !studentId) {
            return res.status(400).json({ 
                success: false,
                message: 'All fields are required: name, email, password, studentId' 
            });
        }

        if (!classId) {
            return res.status(400).json({ 
                success: false,
                message: 'Class assignment is required' 
            });
        }

        // ✅ FIX: Check if staff has permission for this class
        const staff = await User.findById(staffId).populate('assignedClasses');
        if (!staff) {
            return res.status(404).json({ 
                success: false,
                message: 'Staff not found' 
            });
        }

        console.log('🟡 Staff assigned classes:', staff.assignedClasses.map(c => ({
            id: c._id,
            name: c.name,
            section: c.section
        })));

        // Check if staff is assigned to the selected class
        const isAssignedToClass = staff.assignedClasses.some(
            cls => cls._id.toString() === classId
        );

        if (!isAssignedToClass) {
            return res.status(403).json({ 
                success: false,
                message: 'You are not assigned to this class. Please select from your assigned classes.' 
            });
        }

        // Check for existing student
        const existingStudent = await User.findOne({ 
            $or: [
                { email: email.toLowerCase().trim() },
                { studentId: studentId.trim() }
            ]
        });
        
        if (existingStudent) {
            return res.status(400).json({ 
                success: false,
                message: 'Student with this email or ID already exists' 
            });
        }

        // ✅ FIX: Get class details
        const classDoc = await Class.findById(classId);
        if (!classDoc) {
            return res.status(400).json({ 
                success: false,
                message: 'Selected class not found' 
            });
        }

        console.log('✅ Class found:', {
            name: classDoc.name,
            section: classDoc.section,
            academicYear: classDoc.academicYear
        });

        // Create student
        const newStudent = new User({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: password,
            studentId: studentId.trim(),
            role: 'student',
            class: classId
        });

        await newStudent.save();
        console.log('✅ Student created:', newStudent._id);

        // ✅ FIX: Update class with student
        await Class.findByIdAndUpdate(classId, {
            $addToSet: { students: newStudent._id }
        });
        console.log(`✅ Added student to class: ${classDoc.name}-${classDoc.section}`);

        // Return populated student data
        const populatedStudent = await User.findById(newStudent._id)
            .populate({
                path: 'class',
                select: 'name section academicYear'
            })
            .select('-password');

        console.log('🎉 Student enrollment completed:', {
            name: populatedStudent.name,
            studentId: populatedStudent.studentId,
            class: `${populatedStudent.class.name}-${populatedStudent.class.section}`
        });

        res.status(201).json({ 
            success: true,
            message: `Student enrolled successfully in ${classDoc.name}-${classDoc.section}`,
            data: populatedStudent 
        });

    } catch (error) {
        console.error('🔴 Add student error:', error);
        
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                success: false,
                message: `Student with this ${field} already exists` 
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: 'Error enrolling student', 
            error: error.message 
        });
    }
},

getMySubjects: async (req, res) => {
    try {
        const staffId = req.user.id;
        
        console.log('🟡 Fetching subjects for staff:', staffId);

        // Find subjects assigned to this staff that have classes
        const subjects = await Subject.find({ 
            staff: staffId,
            classes: { $exists: true, $not: { $size: 0 } } // Only subjects with classes
        }).populate('classes');
        
        console.log('🟡 Subjects found:', subjects.length);
        subjects.forEach((subject, index) => {
            console.log(`Subject ${index + 1}:`, {
                name: subject.name,
                code: subject.code,
                classesCount: subject.classes?.length || 0,
                classes: subject.classes?.map(c => `${c.name}-${c.section}`) || []
            });
        });

        if (subjects.length === 0) {
            return res.status(404).json({ 
                success: false, // ✅ Add success field
                message: 'No subjects with assigned classes found. Please contact admin to assign classes to your subjects.' 
            });
        }

        // ✅ Return in consistent format that frontend expects
        res.json({
            success: true,
            data: subjects,
            count: subjects.length
        });
    } catch (error) {
        console.error('🔴 Get subjects error:', error);
        res.status(500).json({ 
            success: false, // ✅ Add success field
            message: 'Error fetching subjects', 
            error: error.message 
        });
    }
},

getClasses: async (req, res) => {
    try {
        const staffId = req.user.id;
        
        console.log('🟡 Fetching classes for staff:', staffId);

        // Get staff with populated assignedClasses
        const staff = await User.findById(staffId)
            .populate('assignedClasses')
            .select('assignedClasses name email');
        
        if (!staff) {
            return res.status(404).json({
                success: false,
                message: 'Staff not found'
            });
        }

        console.log('🟡 Staff:', staff.name, staff.email);
        console.log('🟡 assignedClasses:', staff.assignedClasses);
        console.log('🟡 Number of classes:', staff.assignedClasses ? staff.assignedClasses.length : 0);

        const classes = staff.assignedClasses || [];

        // ✅ FIX: Format classes for frontend dropdown
        const formattedClasses = classes.map(cls => ({
            value: cls._id,
            label: `${cls.name}-${cls.section} (${cls.academicYear})`
        }));

        // Log class details for debugging
        formattedClasses.forEach((cls, index) => {
            console.log(`Class ${index + 1}:`, cls);
        });

        res.json({
            success: true,
            data: formattedClasses, // ✅ Return formatted data
            count: classes.length
        });

    } catch (error) {
        console.error('🔴 Get classes error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching classes', 
            error: error.message 
        });
    }
},

    getAllClasses: async (req, res) => {
        try {
            const classes = await Class.find()
                .populate('students')
                .sort({ className: 1 });
            res.json(classes);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching classes', error: error.message });
        }
    },

generateQR: async (req, res) => {
    try {
        const { subjectId, date, classId } = req.body;
        const staffId = req.user.id;

        console.log('🟡 QR Generation Request:', { subjectId, date, classId, staffId });

        // Validate input
        if (!subjectId || !date) {
            return res.status(400).json({ message: 'Subject ID and date are required' });
        }

        // Parse and validate date
        let attendanceDate;
        try {
            attendanceDate = new Date(date);
            if (isNaN(attendanceDate.getTime())) {
                return res.status(400).json({ message: 'Invalid date format' });
            }
        } catch (dateError) {
            return res.status(400).json({ message: 'Invalid date format' });
        }

        // Find the subject
        const subject = await Subject.findById(subjectId)
            .populate('classes')
            .populate('staff');
        
        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        // Check if staff owns this subject
        if (!subject.staff || subject.staff._id.toString() !== staffId) {
            return res.status(403).json({ message: 'Not authorized for this subject' });
        }

        // Check if subject has classes
        if (!subject.classes || subject.classes.length === 0) {
            return res.status(400).json({ 
                message: 'Subject has no classes assigned. Please contact admin.' 
            });
        }

        let targetClass;
        
        // If classId is provided, use that specific class
        if (classId) {
            targetClass = subject.classes.find(cls => 
                cls._id.toString() === classId
            );
            if (!targetClass) {
                return res.status(400).json({ 
                    message: 'Selected class is not assigned to this subject' 
                });
            }
        } else {
            // Use the first class
            targetClass = subject.classes[0];
        }

        // Create QR data with consistent format
        const qrDataObject = {
            subjectId: subjectId.toString(),
            classId: targetClass._id.toString(),
            date: attendanceDate.toISOString().split('T')[0], // YYYY-MM-DD
            staffId: staffId.toString(),
            timestamp: Date.now(),
            type: 'attendance' // Add type for consistency
        };

        const qrDataString = JSON.stringify(qrDataObject);

        console.log('🟡 Generated QR Data:', qrDataObject);

        // Check if QR code already exists
        const existingQR = await QRCode.findOne({
            subject: subjectId,
            class: targetClass._id,
            date: attendanceDate,
            expiresAt: { $gt: new Date() }
        });

        if (existingQR) {
            return res.status(400).json({ 
                message: 'QR code already generated for this subject, class and date' 
            });
        }

        // Create QR code record (expires in 2 hours)
        const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
        
        const qrCode = new QRCode({
            subject: subjectId,
            class: targetClass._id,
            date: attendanceDate,
            staff: staffId,
            qrData: qrDataString, // Store the exact string that will be in QR code
            expiresAt: expiresAt
        });

        await qrCode.save();
        console.log('✅ QR code record saved to database');

        // Generate QR image
        return new Promise((resolve, reject) => {
            const qr_png = qr.image(qrDataString, { type: 'png' });
            const chunks = [];
            
            qr_png.on('data', chunk => chunks.push(chunk));
            qr_png.on('end', () => {
                try {
                    const qrBuffer = Buffer.concat(chunks);
                    const qrBase64 = qrBuffer.toString('base64');
                    
                    console.log('✅ QR image generated successfully');
                    
                    res.json({
                        qrCode: `data:image/png;base64,${qrBase64}`,
                        qrId: qrCode._id,
                        subject: subject.name,
                        class: targetClass.className,
                        date: attendanceDate.toISOString().split('T')[0],
                        expiresAt: qrCode.expiresAt,
                        qrData: qrDataString // Also return the data for debugging
                    });
                    resolve();
                } catch (error) {
                    console.error('❌ Error generating QR image:', error);
                    reject(error);
                }
            });
            
            qr_png.on('error', (error) => {
                console.error('❌ QR image generation error:', error);
                reject(error);
            });
        });

    } catch (error) {
        console.error('🔴 QR generation error:', error);
        res.status(500).json({ message: 'Error generating QR code: ' + error.message });
    }
},

    scanQR: async (req, res) => {
        try {
            const { qrData } = req.body;
            const studentId = req.user.id;

            let qrInfo;
            try {
                qrInfo = JSON.parse(qrData);
            } catch (parseError) {
                return res.status(400).json({ message: 'Invalid QR code format' });
            }

            const { subjectId, classId, date } = qrInfo;

            // Verify QR code exists and is active
            const qrCode = await QRCode.findOne({
                qrData: qrData,
                isActive: true,
                expiresAt: { $gt: new Date() }
            });

            if (!qrCode) {
                return res.status(400).json({ message: 'Invalid or expired QR code' });
            }

            // Check if student is in the correct class
            const student = await User.findById(studentId);
            if (!student) {
                return res.status(400).json({ message: 'Student not found' });
            }

            if (student.class.toString() !== classId) {
                return res.status(400).json({ message: 'Not authorized for this class' });
            }

            // Check if attendance already marked
            const existingAttendance = await Attendance.findOne({
                student: studentId,
                subject: subjectId,
                date: new Date(date)
            });

            if (existingAttendance) {
                return res.status(400).json({ message: 'Attendance already marked for this subject' });
            }

            // Create attendance record
            const attendance = new Attendance({
                student: studentId,
                subject: subjectId,
                class: classId,
                date: new Date(date),
                status: 'present',
                qrCode: qrCode._id
            });

            await attendance.save();

            const subject = await Subject.findById(subjectId);

            res.json({
                message: 'Attendance marked successfully',
                subject: subject.name,
                status: 'present',
                date: date,
                timestamp: new Date()
            });

        } catch (error) {
            res.status(500).json({ message: 'Error scanning QR code', error: error.message });
        }
    },

getAttendanceReport: async (req, res) => {
    try {
        const staffId = req.user.id;
        const { studentId, subjectId, startDate, endDate, classId } = req.query;

        console.log('🟡 Staff attendance report request:', { 
            staffId, 
            studentId, 
            subjectId, 
            startDate, 
            endDate, 
            classId 
        });

        // Get staff's subjects with classes
        const staffSubjects = await Subject.find({ 
            staff: staffId,
            classes: { $exists: true, $not: { $size: 0 } }
        }).populate('classes');
        
        const subjectIds = staffSubjects.map(s => s._id);

        console.log('🟡 Staff subjects found:', staffSubjects.length);

        // If staff has no subjects, return empty response
        if (subjectIds.length === 0) {
            return res.json({
                success: true,
                data: [],
                filters: {
                    students: [],
                    subjects: [],
                    classes: []
                },
                summary: {
                    total: 0,
                    present: 0,
                    absent: 0,
                    attendanceRate: 0
                }
            });
        }

        // Build query
        let query = {
            subject: { $in: subjectIds }
        };

        // Apply filters
        if (studentId && studentId !== 'all') {
            query.student = studentId;
        }

        if (subjectId && subjectId !== 'all') {
            query.subject = subjectId;
        }

        if (classId && classId !== 'all') {
            query.class = classId;
        }

        // FIX: Proper date parsing for DD-MM-YYYY format
        if (startDate && endDate) {
            console.log('🟡 Original dates - Start:', startDate, 'End:', endDate);
            
            // Parse DD-MM-YYYY format
            const parseDate = (dateString) => {
                try {
                    const [day, month, year] = dateString.split('-');
                    // Create date in YYYY-MM-DD format (JavaScript Date understands this)
                    return new Date(`${year}-${month}-${day}`);
                } catch (error) {
                    console.error('Date parsing error:', error);
                    return new Date(dateString); // Fallback
                }
            };

            const start = parseDate(startDate);
            const end = parseDate(endDate);
            
            // Set end date to end of day
            end.setHours(23, 59, 59, 999);

            console.log('🟡 Parsed dates - Start:', start, 'End:', end);

            query.date = {
                $gte: start,
                $lte: end
            };
        }

        console.log('🟡 Final query:', JSON.stringify(query, null, 2));

        // Fetch attendance records
        const attendance = await Attendance.find(query)
            .populate('student', 'name studentId email')
            .populate('subject', 'name code')
            .populate('class', 'name section')
            .sort({ date: -1, scannedAt: -1 });

        console.log(`✅ Found ${attendance.length} attendance records`);

        // Log some records for debugging
        if (attendance.length > 0) {
            console.log('📋 Sample attendance records:');
            attendance.slice(0, 3).forEach((record, index) => {
                console.log(`Record ${index + 1}:`, {
                    student: record.student?.name,
                    subject: record.subject?.name,
                    class: record.class?.name,
                    date: record.date,
                    status: record.status
                });
            });
        } else {
            console.log('⚠️ No attendance records found with current filters');
            console.log('🔍 Checking if any records exist without filters...');
            
            // Check if any records exist at all for this staff
            const allRecords = await Attendance.find({ subject: { $in: subjectIds } })
                .populate('student', 'name')
                .populate('subject', 'name')
                .limit(5);
            
            console.log('🔍 All available records for staff:', allRecords.length);
            allRecords.forEach(record => {
                console.log('Available record:', {
                    student: record.student?.name,
                    subject: record.subject?.name,
                    date: record.date,
                    status: record.status
                });
            });
        }

        // Get available students for filters (from staff's classes)
        const allClassIds = [];
        staffSubjects.forEach(subject => {
            subject.classes.forEach(cls => {
                if (cls && !allClassIds.includes(cls._id.toString())) {
                    allClassIds.push(cls._id);
                }
            });
        });

        const studentFilter = await User.find({ 
            role: 'student', 
            class: { $in: allClassIds } 
        }).select('name studentId').sort({ name: 1 });

        // Get available subjects for filters
        const subjectFilter = staffSubjects.map(subject => ({
            _id: subject._id,
            name: subject.name,
            code: subject.code
        }));

        // Get available classes for filters
        const classFilter = [];
        staffSubjects.forEach(subject => {
            subject.classes.forEach(cls => {
                if (cls && !classFilter.some(c => c._id.toString() === cls._id.toString())) {
                    classFilter.push({
                        _id: cls._id,
                        name: cls.name,
                        section: cls.section
                    });
                }
            });
        });

        // Calculate summary
        const presentCount = attendance.filter(a => a.status === 'present').length;
        const absentCount = attendance.filter(a => a.status === 'absent').length;
        const attendanceRate = attendance.length > 0 ? 
            Math.round((presentCount / attendance.length) * 100) : 0;

        console.log('📊 Summary:', {
            total: attendance.length,
            present: presentCount,
            absent: absentCount,
            rate: attendanceRate
        });

        // Format response data for frontend
        const formattedAttendance = attendance.map(record => ({
            _id: record._id,
            student: record.student ? {
                _id: record.student._id,
                name: record.student.name,
                studentId: record.student.studentId,
                email: record.student.email
            } : null,
            subject: record.subject ? {
                _id: record.subject._id,
                name: record.subject.name,
                code: record.subject.code
            } : null,
            class: record.class ? {
                _id: record.class._id,
                name: record.class.name,
                section: record.class.section
            } : null,
            date: record.date,
            status: record.status,
            scannedAt: record.scannedAt,
            createdAt: record.createdAt
        }));

        console.log('✅ Sending attendance report response');

        res.json({
            success: true,
            data: formattedAttendance,
            filters: {
                students: studentFilter,
                subjects: subjectFilter,
                classes: classFilter
            },
            summary: {
                total: attendance.length,
                present: presentCount,
                absent: absentCount,
                attendanceRate: attendanceRate
            }
        });

    } catch (error) {
        console.error('🔴 Staff attendance report error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching attendance report: ' + error.message 
        });
    }
},

getStudentsByClass: async (req, res) => {
    try {
        const staffId = req.user.id;
        
        console.log('🟡 Fetching students for staff:', staffId);

        // Get subjects assigned to this staff with classes
        const staffSubjects = await Subject.find({ 
            staff: staffId,
            classes: { $exists: true, $not: { $size: 0 } }
        }).populate('classes');
        
        console.log('🟡 Staff subjects with classes:', staffSubjects.map(s => ({
            name: s.name,
            classes: s.classes.map(c => c._id)
        })));

        // Get all class IDs from staff's subjects
        const classIds = [];
        staffSubjects.forEach(subject => {
            subject.classes.forEach(cls => {
                if (cls && !classIds.includes(cls._id.toString())) {
                    classIds.push(cls._id);
                }
            });
        });

        console.log('🟡 All class IDs from subjects:', classIds);

        let students = [];
        
        if (classIds.length > 0) {
            // Get students from all classes the staff is associated with
            students = await User.find({ 
                role: 'student', 
                class: { $in: classIds } 
            })
            .populate({
                path: 'class',
                select: 'name section academicYear'
            })
            .select('-password')
            .sort({ name: 1 });
        } else {
            // If no classes assigned, return empty with message
            console.log('⚠️ No classes assigned to staff subjects');
            return res.json({
                success: true, // ✅ Add success field
                data: [],      // ✅ Add data field
                count: 0,      // ✅ Add count field
                message: 'No classes assigned to your subjects'
            });
        }

        console.log('✅ Found students:', students.length);
        
        // Log student details for debugging
        students.forEach(student => {
            console.log('Student:', {
                name: student.name,
                class: student.class,
                classId: student.class?._id,
                className: student.class?.name,
                classSection: student.class?.section
            });
        });

        // ✅ Return in consistent format that frontend expects
        res.json({
            success: true,
            data: students,
            count: students.length
        });
    } catch (error) {
        console.error('🔴 Error fetching students:', error);
        res.status(500).json({ 
            success: false, // ✅ Add success field
            message: 'Error fetching students', 
            error: error.message 
        });
    }
},

    getStudentAttendanceSummary: async (req, res) => {
        try {
            const staffId = req.user.id;
            const { studentId, subjectId } = req.query;

            // Get staff's subjects with classes
            const staffSubjects = await Subject.find({ 
                staff: staffId,
                classes: { $exists: true, $not: { $size: 0 } }
            });
            const subjectIds = staffSubjects.map(s => s._id);

            let query = {
                subject: { $in: subjectIds }
            };

            if (studentId) query.student = studentId;
            if (subjectId) query.subject = subjectId;

            const attendance = await Attendance.find(query)
                .populate('subject')
                .populate('class');

            // Calculate summary
            const totalClasses = staffSubjects.length;
            const attendedClasses = attendance.length;
            const attendancePercentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;

            res.json({
                totalClasses,
                attendedClasses,
                attendancePercentage: attendancePercentage.toFixed(1),
                attendanceRecords: attendance
            });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching attendance summary', error: error.message });
        }
    },

    getTodayAttendance: async (req, res) => {
        try {
            const staffId = req.user.id;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            // Get staff's subjects with classes
            const staffSubjects = await Subject.find({ 
                staff: staffId,
                classes: { $exists: true, $not: { $size: 0 } }
            });
            const subjectIds = staffSubjects.map(s => s._id);

            const attendance = await Attendance.find({
                date: { $gte: today, $lt: tomorrow },
                subject: { $in: subjectIds }
            })
            .populate('student')
            .populate('subject')
            .populate('class')
            .sort({ scannedAt: -1 });

            res.json(attendance);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching today\'s attendance', error: error.message });
        }
    }
};

module.exports = staffController;