const User = require('../models/User');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const adminController = {
    // Dashboard stats
    getDashboardStats: async (req, res) => {
        try {
            const totalStudents = await User.countDocuments({ role: 'student' });
            const totalStaff = await User.countDocuments({ role: 'staff' });
            const totalClasses = await Class.countDocuments();
            const totalSubjects = await Subject.countDocuments();
            const totalAttendance = await Attendance.countDocuments();

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            const todayAttendance = await Attendance.countDocuments({
                date: { $gte: today, $lt: tomorrow }
            });

            res.json({
                success: true,
                data: {
                    totalStudents,
                    totalStaff,
                    totalClasses,
                    totalSubjects,
                    totalAttendance,
                    todayAttendance
                }
            });
        } catch (error) {
            console.error('Dashboard error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Server error', 
                error: error.message 
            });
        }
    },

    // Regular class addition
    addClass: async (req, res) => {
        try {
            const { name, section, academicYear, description } = req.body;
           
            console.log('🟡 Creating class:', { name, section, academicYear });
            
            // Basic validation
            if (!name || !name.trim()) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Class name is required' 
                });
            }
            
            if (!section || !section.trim()) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Section is required' 
                });
            }
            
            if (!academicYear || !academicYear.trim()) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Academic year is required' 
                });
            }

            // Trim and format
            const trimmedName = name.trim();
            const trimmedSection = section.trim().toUpperCase();
            const trimmedAcademicYear = academicYear.trim();

            // Check for empty values after trimming
            if (!trimmedName || !trimmedSection || !trimmedAcademicYear) {
                return res.status(400).json({ 
                    success: false,
                    message: 'All fields must contain valid values' 
                });
            }

            console.log('🔄 Processed class data:', {
                name: trimmedName,
                section: trimmedSection,
                academicYear: trimmedAcademicYear
            });

            // Check for existing class
            const existingClass = await Class.findOne({
                name: trimmedName,
                section: trimmedSection,
                academicYear: trimmedAcademicYear
            });

            if (existingClass) {
                console.log('🔴 Class already exists:', existingClass);
                return res.status(400).json({ 
                    success: false,
                    message: `Class "${trimmedName}" with section "${trimmedSection}" and academic year "${trimmedAcademicYear}" already exists` 
                });
            }

            // Create new class
            const newClass = new Class({
                name: trimmedName,
                section: trimmedSection,
                academicYear: trimmedAcademicYear,
                description: description?.trim() || '',
                isActive: true
            });

            await newClass.save();
            
            console.log('✅ CLASS CREATED SUCCESSFULLY:', {
                id: newClass._id,
                name: newClass.name,
                section: newClass.section,
                academicYear: newClass.academicYear
            });
            
            res.status(201).json({ 
                success: true,
                message: 'Class added successfully!', 
                data: newClass 
            });
            
        } catch (error) {
            console.error('🔴 Add class error:', error);
            
            // Handle MongoDB duplicate key error
            if (error.code === 11000) {
                const duplicateField = error.keyPattern ? Object.keys(error.keyPattern)[0] : 'unknown';
                console.log('🔴 Duplicate key error on field:', duplicateField);
                
                return res.status(400).json({ 
                    success: false,
                    message: `Class creation failed. Please contact admin to fix database indexes.`,
                    errorCode: 'DUPLICATE_KEY'
                });
            }
            
            res.status(500).json({ 
                success: false,
                message: 'Error adding class', 
                error: error.message 
            });
        }
    },

    // 🚨 NUCLEAR OPTION - This WILL fix the issue
    nuclearFix: async (req, res) => {
        try {
            console.log('🚨 STARTING NUCLEAR FIX...');
            
            // Get the classes collection
            const classesCollection = mongoose.connection.db.collection('classes');
            
            // 1. Get all current indexes
            const indexes = await classesCollection.indexes();
            console.log('🔍 CURRENT INDEXES:', indexes.map(idx => idx.name));
            
            // 2. Drop ALL indexes except _id_
            for (const index of indexes) {
                if (index.name !== '_id_') {
                    try {
                        await classesCollection.dropIndex(index.name);
                        console.log(`✅ Dropped index: ${index.name}`);
                    } catch (e) {
                        console.log(`ℹ️ Could not drop ${index.name}: ${e.message}`);
                    }
                }
            }
            
            // 3. Check if className field exists in any document and fix it
            const classesWithClassName = await classesCollection.find({ className: { $exists: true } }).toArray();
            if (classesWithClassName.length > 0) {
                console.log(`🔄 Found ${classesWithClassName.length} documents with className field, fixing...`);
                for (const cls of classesWithClassName) {
                    await classesCollection.updateOne(
                        { _id: cls._id },
                        { 
                            $unset: { className: "" },
                            $set: { name: cls.className || cls.name || "Unknown" }
                        }
                    );
                }
            }
            
            // 4. Create ONLY the correct compound index
            await classesCollection.createIndex(
                { name: 1, section: 1, academicYear: 1 }, 
                { 
                    unique: true, 
                    name: "class_unique_compound",
                    background: true
                }
            );
            console.log('✅ Created correct compound index');
            
            // 5. Verify final indexes
            const finalIndexes = await classesCollection.indexes();
            console.log('🎯 FINAL INDEXES:', finalIndexes.map(idx => idx.name));
            
            res.json({
                success: true,
                message: 'Nuclear fix completed! Database is now clean. You can add classes normally.',
                indexesBefore: indexes.map(idx => idx.name),
                indexesAfter: finalIndexes.map(idx => idx.name),
                fixedDocuments: classesWithClassName.length
            });
            
        } catch (error) {
            console.error('🔴 Nuclear fix error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Nuclear fix failed: ' + error.message 
            });
        }
    },

    // 🎯 ULTIMATE FIX - Direct MongoDB solution
    ultimateAddClass: async (req, res) => {
        try {
            const { name, section, academicYear, description } = req.body;
           
            console.log('🎯 ULTIMATE CLASS CREATION:', { name, section, academicYear });
            
            if (!name || !section || !academicYear) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Class name, section, and academic year are required' 
                });
            }

            const trimmedName = name.trim();
            const trimmedSection = section.trim().toUpperCase();
            const trimmedAcademicYear = academicYear.trim();

            // 🎯 DIRECT MONGODB INSERT - No Mongoose, no validation, no indexes
            const classesCollection = mongoose.connection.db.collection('classes');
            
            const newClass = {
                name: trimmedName,
                section: trimmedSection,
                academicYear: trimmedAcademicYear,
                description: description?.trim() || '',
                isActive: true,
                students: [],
                subjects: [],
                staffs: [],
                createdAt: new Date(),
                updatedAt: new Date()
            };

            // Check if exact combination already exists manually
            const existing = await classesCollection.findOne({
                name: trimmedName,
                section: trimmedSection, 
                academicYear: trimmedAcademicYear
            });

            if (existing) {
                return res.status(400).json({ 
                    success: false,
                    message: `Class "${trimmedName}" with section "${trimmedSection}" and academic year "${trimmedAcademicYear}" already exists` 
                });
            }

            const result = await classesCollection.insertOne(newClass);
            
            console.log('🎯 ULTIMATE CLASS CREATED! ID:', result.insertedId);
            
            res.status(201).json({ 
                success: true,
                message: 'Class added successfully! 🎉', 
                data: {
                    _id: result.insertedId,
                    ...newClass
                }
            });
            
        } catch (error) {
            console.error('🔴 Ultimate add class error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error: ' + error.message 
            });
        }
    },

    getClasses: async (req, res) => {
        try {
            const classes = await Class.find()
                .populate('students', 'name studentId')
                .populate('subjects', 'name code')
                .populate('staffs', 'name staffId')
                .sort({ name: 1, section: 1, academicYear: 1 });
            
            res.json({
                success: true,
                data: classes,
                count: classes.length
            });
        } catch (error) {
            console.error('Get classes error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching classes', 
                error: error.message 
            });
        }
    },

    getAvailableClasses: async (req, res) => {
        try {
            const classes = await Class.find({ isActive: true })
                .select('name section academicYear')
                .sort({ name: 1, section: 1 });
            
            res.json({
                success: true,
                data: classes
            });
        } catch (error) {
            console.error('Get available classes error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching classes', 
                error: error.message 
            });
        }
    },

    // Staff management
    addStaff: async (req, res) => {
        try {
            const { name, email, password, staffId, subjects, classes } = req.body;

            console.log('🟡 Creating staff with data:', { name, email, staffId, subjects, classes });

            if (!name || !email || !password || !staffId) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Name, email, password, and staff ID are required' 
                });
            }

            if (!subjects || !Array.isArray(subjects) || subjects.length === 0) {
                return res.status(400).json({ 
                    success: false,
                    message: 'At least one subject is required' 
                });
            }

            const existingStaff = await User.findOne({ 
                $or: [
                    { email: email.toLowerCase().trim() },
                    { staffId: staffId.trim() }
                ]
            });
            
            if (existingStaff) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Staff with this email or ID already exists' 
                });
            }

            let validClassIds = [];
            if (classes && classes.length > 0) {
                if (Array.isArray(classes)) {
                    validClassIds = classes.filter(classId => 
                        classId && typeof classId === 'string' && classId.trim().length > 0
                    );
                } else if (typeof classes === 'string' && classes.trim().length > 0) {
                    validClassIds = [classes.trim()];
                }
                
                if (validClassIds.length > 0) {
                    const existingClasses = await Class.find({ _id: { $in: validClassIds } });
                    if (existingClasses.length !== validClassIds.length) {
                        const validIds = existingClasses.map(cls => cls._id.toString());
                        validClassIds = validClassIds.filter(id => validIds.includes(id));
                    }
                }
            }

            const newStaff = new User({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password: password,
                staffId: staffId.trim(),
                role: 'staff',
                subjects: subjects.map(sub => sub.trim()).filter(sub => sub.length > 0),
                assignedClasses: validClassIds
            });

            await newStaff.save();

            if (validClassIds.length > 0) {
                await Class.updateMany(
                    { _id: { $in: validClassIds } },
                    { $addToSet: { staffs: newStaff._id } }
                );
            }

            try {
                for (const subjectName of subjects) {
                    if (subjectName && subjectName.trim()) {
                        const baseCode = subjectName.toUpperCase().replace(/\s+/g, '_').substring(0, 8);
                        const uniqueCode = `${baseCode}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
                        
                        const subject = new Subject({
                            name: subjectName.trim(),
                            code: uniqueCode,
                            staff: newStaff._id,
                            classes: validClassIds,
                            createdAt: new Date()
                        });
                        
                        await subject.save();
                    }
                }
            } catch (subjectError) {
                console.log('⚠️ Subject creation failed:', subjectError.message);
            }

            const populatedStaff = await User.findById(newStaff._id)
                .populate({
                    path: 'assignedClasses',
                    select: 'name section academicYear'
                })
                .select('-password');

            res.status(201).json({ 
                success: true,
                message: `Staff added successfully with ${subjects.length} subjects and ${validClassIds.length} classes!`,
                data: populatedStaff 
            });

        } catch (error) {
            console.error('🔴 Add staff error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error adding staff: ' + error.message 
            });
        }
    },

    getStaff: async (req, res) => {
        try {
            const staff = await User.find({ role: 'staff' })
                .populate({
                    path: 'assignedClasses',
                    select: 'name section academicYear'
                })
                .select('-password')
                .sort({ createdAt: -1 });
            
            const formattedStaff = staff.map(member => {
                let classesDisplay = 'No classes assigned';
                if (member.assignedClasses && member.assignedClasses.length > 0) {
                    classesDisplay = member.assignedClasses.map(cls => 
                        `${cls.name}-${cls.section}`
                    ).join(', ');
                }

                let subjectsDisplay = 'No subjects assigned';
                if (member.subjects && Array.isArray(member.subjects) && member.subjects.length > 0) {
                    const validSubjects = member.subjects.filter(subject => 
                        subject && typeof subject === 'string' && subject.trim() !== ''
                    );
                    if (validSubjects.length > 0) {
                        subjectsDisplay = validSubjects.join(', ');
                    }
                }

                return {
                    _id: member._id,
                    staffId: member.staffId,
                    name: member.name,
                    email: member.email,
                    classes: classesDisplay,
                    subjects: subjectsDisplay,
                    contactNumber: member.contactNumber || 'Not provided',
                    createdAt: member.createdAt
                };
            });

            res.json({
                success: true,
                data: formattedStaff,
                count: staff.length
            });

        } catch (error) {
            console.error('🔴 Get staff error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching staff data', 
                error: error.message 
            });
        }
    },

    // Student management
    getStudents: async (req, res) => {
        try {
            const { classId } = req.query;
            let query = { role: 'student' };
            
            if (classId) {
                query.class = classId;
            }

            const students = await User.find(query)
                .populate('class', 'name section')
                .select('-password')
                .sort({ name: 1 });
            
            res.json({
                success: true,
                data: students,
                count: students.length
            });
        } catch (error) {
            console.error('Get students error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching students', 
                error: error.message 
            });
        }
    },

    // Subject management
    getSubjects: async (req, res) => {
        try {
            const { staffId } = req.query;
            let query = {};
            
            if (staffId) {
                query.staff = staffId;
            }

            const subjects = await Subject.find(query)
                .populate('classes', 'name section')
                .populate('staff', 'name staffId')
                .sort({ name: 1 });
            
            res.json({
                success: true,
                data: subjects,
                count: subjects.length
            });
        } catch (error) {
            console.error('Get subjects error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching subjects', 
                error: error.message 
            });
        }
    },

    addSubject: async (req, res) => {
        try {
            const { name, code, classIds, staffId } = req.body;

            if (!name || !code) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Subject name and code are required' 
                });
            }

            const existingSubject = await Subject.findOne({ 
                $or: [
                    { name: { $regex: new RegExp(`^${name}$`, 'i') } },
                    { code: { $regex: new RegExp(`^${code}$`, 'i') } }
                ]
            });
            
            if (existingSubject) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Subject with this name or code already exists' 
                });
            }

            const newSubject = new Subject({
                name: name.trim(),
                code: code.trim().toUpperCase(),
                classes: classIds || [],
                staff: staffId
            });

            await newSubject.save();

            if (classIds && classIds.length > 0) {
                await Class.updateMany(
                    { _id: { $in: classIds } },
                    { $addToSet: { subjects: newSubject._id } }
                );
            }

            if (staffId) {
                await User.findByIdAndUpdate(staffId, {
                    $addToSet: { subjects: newSubject._id }
                });
            }

            const populatedSubject = await Subject.findById(newSubject._id)
                .populate('classes', 'name section')
                .populate('staff', 'name staffId');

            res.status(201).json({ 
                success: true,
                message: 'Subject added successfully', 
                data: populatedSubject 
            });
        } catch (error) {
            console.error('Add subject error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error adding subject', 
                error: error.message 
            });
        }
    },

    updateSubject: async (req, res) => {
        try {
            const { subjectId } = req.params;
            const { name, code, classIds, staffId } = req.body;

            const subject = await Subject.findById(subjectId);
            if (!subject) {
                return res.status(404).json({ 
                    success: false,
                    message: 'Subject not found' 
                });
            }

            if (name) {
                const existingSubject = await Subject.findOne({
                    _id: { $ne: subjectId },
                    name: { $regex: new RegExp(`^${name}$`, 'i') }
                });
                if (existingSubject) {
                    return res.status(400).json({ 
                        success: false,
                        message: 'Subject with this name already exists' 
                    });
                }
                subject.name = name.trim();
            }

            if (code) {
                const existingSubject = await Subject.findOne({
                    _id: { $ne: subjectId },
                    code: { $regex: new RegExp(`^${code}$`, 'i') }
                });
                if (existingSubject) {
                    return res.status(400).json({ 
                        success: false,
                        message: 'Subject with this code already exists' 
                    });
                }
                subject.code = code.trim().toUpperCase();
            }

            if (classIds) {
                subject.classes = classIds;
            }

            if (staffId) {
                subject.staff = staffId;
            }

            await subject.save();

            const populatedSubject = await Subject.findById(subjectId)
                .populate('classes', 'name section')
                .populate('staff', 'name staffId');

            res.json({
                success: true,
                message: 'Subject updated successfully',
                data: populatedSubject
            });
        } catch (error) {
            console.error('Update subject error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error updating subject', 
                error: error.message 
            });
        }
    },

    assignClassesToSubject: async (req, res) => {
        try {
            const { subjectId, classIds } = req.body;

            if (!subjectId || !classIds || !Array.isArray(classIds)) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Subject ID and class IDs array are required' 
                });
            }

            const subject = await Subject.findById(subjectId);
            if (!subject) {
                return res.status(404).json({ 
                    success: false,
                    message: 'Subject not found' 
                });
            }

            const classes = await Class.find({ _id: { $in: classIds } });
            if (classes.length !== classIds.length) {
                return res.status(404).json({ 
                    success: false,
                    message: 'One or more classes not found' 
                });
            }

            subject.classes = classIds;
            await subject.save();

            await Class.updateMany(
                { _id: { $in: classIds } },
                { $addToSet: { subjects: subjectId } }
            );

            const populatedSubject = await Subject.findById(subjectId)
                .populate('classes', 'name section')
                .populate('staff', 'name staffId');

            res.json({ 
                success: true,
                message: 'Classes assigned to subject successfully',
                data: populatedSubject
            });
        } catch (error) {
            console.error('Assign classes error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error assigning classes to subject', 
                error: error.message 
            });
        }
    },

    // Assignment routes
    assignStaffToClass: async (req, res) => {
        try {
            const { classId, staffId } = req.body;

            if (!classId || !staffId) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Class ID and Staff ID are required' 
                });
            }

            const classExists = await Class.findById(classId);
            if (!classExists) {
                return res.status(404).json({ 
                    success: false,
                    message: 'Class not found' 
                });
            }

            const staffExists = await User.findById(staffId);
            if (!staffExists || staffExists.role !== 'staff') {
                return res.status(404).json({ 
                    success: false,
                    message: 'Staff not found' 
                });
            }

            await Class.findByIdAndUpdate(classId, {
                $addToSet: { staffs: staffId }
            });

            await User.findByIdAndUpdate(staffId, {
                $addToSet: { assignedClasses: classId }
            });

            res.json({ 
                success: true,
                message: 'Staff assigned to class successfully' 
            });
        } catch (error) {
            console.error('Assign staff error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error assigning staff to class', 
                error: error.message 
            });
        }
    },

    assignSubjectToStaff: async (req, res) => {
        try {
            const { subjectId, staffId } = req.body;

            if (!subjectId || !staffId) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Subject ID and Staff ID are required' 
                });
            }

            const subjectExists = await Subject.findById(subjectId);
            if (!subjectExists) {
                return res.status(404).json({ 
                    success: false,
                    message: 'Subject not found' 
                });
            }

            const staffExists = await User.findById(staffId);
            if (!staffExists || staffExists.role !== 'staff') {
                return res.status(404).json({ 
                    success: false,
                    message: 'Staff not found' 
                });
            }

            await Subject.findByIdAndUpdate(subjectId, {
                staff: staffId
            });

            await User.findByIdAndUpdate(staffId, {
                $addToSet: { subjects: subjectId }
            });

            res.json({ 
                success: true,
                message: 'Subject assigned to staff successfully' 
            });
        } catch (error) {
            console.error('Assign subject error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error assigning subject to staff', 
                error: error.message 
            });
        }
    },

    // Attendance reports
    getAttendanceReport: async (req, res) => {
        try {
            const { classId, date, startDate, endDate } = req.query;
            
            console.log('🟡 Admin attendance report request:', { classId, date, startDate, endDate });

            let query = {};

            if (classId && classId !== '') {
                query.class = classId;
            }

            if (startDate && endDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                query.date = { $gte: start, $lte: end };
            } else if (date) {
                const startDateObj = new Date(date);
                startDateObj.setHours(0, 0, 0, 0);
                const endDateObj = new Date(date);
                endDateObj.setHours(23, 59, 59, 999);
                query.date = { $gte: startDateObj, $lte: endDateObj };
            }

            const attendance = await Attendance.find(query)
                .populate('student', 'name studentId')
                .populate('class', 'name section')
                .populate('subject', 'name')
                .sort({ date: -1 });

            const reportMap = {};

            attendance.forEach(record => {
                if (!record.class) return;

                const classKey = record.class._id.toString();
                const dateKey = record.date.toISOString().split('T')[0];
                const key = `${classKey}_${dateKey}`;

                if (!reportMap[key]) {
                    reportMap[key] = {
                        classId: record.class._id,
                        className: `${record.class.name} - ${record.class.section}`,
                        date: dateKey,
                        present: 0,
                        total: 0,
                        students: new Set()
                    };
                }

                if (record.student) {
                    reportMap[key].students.add(record.student._id.toString());
                }

                reportMap[key].total++;
                if (record.status === 'present') {
                    reportMap[key].present++;
                }
            });

            const report = Object.values(reportMap).map(item => ({
                classId: item.classId,
                className: item.className,
                date: item.date,
                present: item.present,
                total: item.students.size > 0 ? item.students.size : item.total,
                percentage: item.students.size > 0 ? 
                    ((item.present / item.students.size) * 100).toFixed(1) : 
                    (item.total > 0 ? ((item.present / item.total) * 100).toFixed(1) : 0)
            }));

            res.json({
                success: true,
                data: report,
                count: report.length
            });
        } catch (error) {
            console.error('🔴 Admin attendance report error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching report', 
                error: error.message 
            });
        }
    },

    // Debug functions
    debugClasses: async (req, res) => {
        try {
            const classes = await Class.find({})
                .select('name section academicYear createdAt')
                .sort({ name: 1, section: 1 });
            
            console.log('🔍 ALL EXISTING CLASSES:');
            classes.forEach(cls => {
                console.log(`- ${cls.name} | Section: ${cls.section} | Academic Year: ${cls.academicYear}`);
            });

            res.json({
                success: true,
                data: classes,
                count: classes.length
            });
        } catch (error) {
            console.error('Debug classes error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching classes', 
                error: error.message 
            });
        }
    },

    debugStaff: async (req, res) => {
        try {
            const staff = await User.find({ role: 'staff' })
                .select('name email staffId subjects assignedClasses')
                .populate('assignedClasses', 'name section');
            
            console.log('🔍 ALL STAFF DATA:');
            staff.forEach(s => {
                console.log(`--- ${s.name} (${s.staffId}) ---`);
                console.log('Email:', s.email);
                console.log('Subjects:', s.subjects);
                console.log('Assigned Classes:', s.assignedClasses);
                console.log('-------------------');
            });

            res.json({
                success: true,
                data: staff,
                message: 'Check server console for detailed staff data'
            });
        } catch (error) {
            console.error('Debug staff error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error debugging staff' 
            });
        }
    },

    // Cleanup and delete functions
    cleanupClasses: async (req, res) => {
        try {
            const result = await Class.deleteMany({
                $or: [
                    { name: { $in: [null, ''] } },
                    { name: { $exists: false } }
                ]
            });
            
            console.log(`✅ Cleaned up ${result.deletedCount} corrupted class records`);
            
            res.json({
                success: true,
                message: `Cleaned up ${result.deletedCount} corrupted class records`,
                deletedCount: result.deletedCount
            });
        } catch (error) {
            console.error('🔴 Cleanup classes error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error cleaning up classes', 
                error: error.message 
            });
        }
    },

    deleteClass: async (req, res) => {
        try {
            const { classId } = req.params;
            const classDoc = await Class.findById(classId);
            if (!classDoc) {
                return res.status(404).json({ 
                    success: false,
                    message: 'Class not found' 
                });
            }

            await User.updateMany({ class: classId }, { $unset: { class: 1 } });
            await Subject.updateMany({ classes: classId }, { $pull: { classes: classId } });
            await User.updateMany({ assignedClasses: classId }, { $pull: { assignedClasses: classId } });
            await Class.findByIdAndDelete(classId);

            res.json({ 
                success: true,
                message: 'Class deleted successfully' 
            });
        } catch (error) {
            console.error('Delete class error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error deleting class', 
                error: error.message 
            });
        }
    },

    deleteStaff: async (req, res) => {
        try {
            const { staffId } = req.params;
            const staff = await User.findById(staffId);
            if (!staff || staff.role !== 'staff') {
                return res.status(404).json({ 
                    success: false,
                    message: 'Staff not found' 
                });
            }

            await Subject.updateMany({ staff: staffId }, { $unset: { staff: 1 } });
            await Class.updateMany({ staffs: staffId }, { $pull: { staffs: staffId } });
            await User.findByIdAndDelete(staffId);

            res.json({ 
                success: true,
                message: 'Staff deleted successfully' 
            });
        } catch (error) {
            console.error('Delete staff error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error deleting staff', 
                error: error.message 
            });
        }
    },

    deleteSubject: async (req, res) => {
        try {
            const { subjectId } = req.params;
            const subject = await Subject.findById(subjectId);
            if (!subject) {
                return res.status(404).json({ 
                    success: false,
                    message: 'Subject not found' 
                });
            }

            await User.updateMany({ subjects: subjectId }, { $pull: { subjects: subjectId } });
            await Class.updateMany({ subjects: subjectId }, { $pull: { subjects: subjectId } });
            await Attendance.deleteMany({ subject: subjectId });
            await Subject.findByIdAndDelete(subjectId);

            res.json({ 
                success: true,
                message: 'Subject deleted successfully' 
            });
        } catch (error) {
            console.error('Delete subject error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error deleting subject', 
                error: error.message 
            });
        }
    }
};

module.exports = adminController;