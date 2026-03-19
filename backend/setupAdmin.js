const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const setupAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Create admin user if not exists
        const adminExists = await User.findOne({ email: 'admin@school.com' });
        if (!adminExists) {
            const admin = new User({
                name: 'System Administrator',
                email: 'admin@school.com',
                password: 'password123',
                role: 'admin'
            });
            await admin.save();
            console.log('✅ Admin user created: admin@school.com / password123');
        } else {
            console.log('✅ Admin user already exists');
        }

        // Create sample staff user
        const staffExists = await User.findOne({ email: 'staff@school.com' });
        if (!staffExists) {
            const staff = new User({
                name: 'John Smith',
                email: 'staff@school.com',
                password: 'password123',
                role: 'staff',
                staffId: 'STAFF001'
            });
            await staff.save();
            console.log('✅ Staff user created: staff@school.com / password123');
        } else {
            console.log('✅ Staff user already exists');
        }

        // Create sample student user
        const studentExists = await User.findOne({ email: 'student@school.com' });
        if (!studentExists) {
            const student = new User({
                name: 'Alice Johnson',
                email: 'student@school.com',
                password: 'password123',
                role: 'student',
                studentId: 'STU001'
            });
            await student.save();
            console.log('✅ Student user created: student@school.com / password123');
        } else {
            console.log('✅ Student user already exists');
        }

        console.log('\n🎉 Setup completed successfully!');
        console.log('\nDemo Accounts:');
        console.log('Admin: admin@school.com / password123');
        console.log('Staff: staff@school.com / password123');
        console.log('Student: student@school.com / password123');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Setup error:', error);
        process.exit(1);
    }
};

setupAdmin();