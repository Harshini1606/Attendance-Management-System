const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    const dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance_system';

    // Enable debug mode in development
    if (process.env.NODE_ENV === 'development') {
        mongoose.set('debug', true);
    }

    try {
        await mongoose.connect(dbURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`[${new Date().toLocaleString()}] ✅ MongoDB connected successfully to ${dbURI}`);
    } catch (error) {
        console.error(`[${new Date().toLocaleString()}] ❌ MongoDB connection failed: ${error.message}`);
        console.log('🔄 Retrying in 5 seconds...');
        setTimeout(connectDB, 5000); // Retry after 5 seconds
    }
};

module.exports = connectDB;
   