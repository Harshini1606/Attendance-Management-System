const User = require('../models/User');
const jwt = require('jsonwebtoken');

// 🔐 Generate JWT token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: process.env.JWT_EXPIRES_IN || '90d'
  });
};

const authController = {
  // 📝 Register new user
  register: async (req, res) => {
    try {
      const { name, email, password, role, staffId, studentId, classId } = req.body;
      console.log('🔵 Registration request received:', req.body);

      if (!name || !email || !password || !role) {
        return res.status(400).json({
          status: 'error',
          message: 'All fields are required: name, email, password, role'
        });
      }

      const validRoles = ['admin', 'staff', 'student'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid role. Must be: admin, staff, or student'
        });
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'User with this email already exists'
        });
      }

      if (role === 'staff' && staffId) {
        const existingStaff = await User.findOne({ staffId });
        if (existingStaff) {
          return res.status(400).json({
            status: 'error',
            message: 'Staff ID already exists'
          });
        }
      }

      if (role === 'student' && studentId) {
        const existingStudent = await User.findOne({ studentId });
        if (existingStudent) {
          return res.status(400).json({
            status: 'error',
            message: 'Student ID already exists'
          });
        }
      }

      const userData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role
      };

      if (role === 'staff' && staffId) {
        userData.staffId = staffId.trim();
      }

      if (role === 'student') {
        if (studentId) userData.studentId = studentId.trim();
        if (classId) userData.class = classId.trim();
      }

      const newUser = new User(userData);
      await newUser.save();

      const token = signToken(newUser._id);

      res.status(201).json({
        status: 'success',
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role
        }
      });
    } catch (error) {
      console.error('🔴 Registration error:', error.message);
      res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
  },

  // 🔓 Login user
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          status: 'error',
          message: 'Please provide email and password'
        });
      }

      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user || !(await user.correctPassword(password, user.password))) {
        return res.status(401).json({
          status: 'error',
          message: 'Incorrect email or password'
        });
      }

      const token = signToken(user._id);

      res.status(200).json({
        status: 'success',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error('🔴 Login error:', error.message);
      res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
  },

  // 👤 Get current user
  getMe: async (req, res) => {
    try {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found'
        });
      }

      res.status(200).json({
        status: 'success',
        user
      });
    } catch (error) {
      console.error('🔴 GetMe error:', error.message);
      res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
  }
};

module.exports = authController;
