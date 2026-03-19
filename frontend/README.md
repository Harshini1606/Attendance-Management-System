# QR Code Attendance System

A comprehensive attendance management system using QR codes for educational institutions.

## Features

### Admin
- View dashboard with statistics
- Manage classes and assign staff
- Add staff members with subjects
- View attendance reports by class

### Staff
- View assigned classes and subjects
- Enroll students manually
- Generate QR codes for attendance
- View attendance reports

### Student
- Scan QR codes to mark attendance
- View attendance history
- Check today's attendance status

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- QR code generation

### Frontend
- React.js
- React Router for navigation
- Tailwind CSS for styling
- QR code scanning

## Setup Instructions

### Backend Setup
1. Navigate to backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Create `.env` file with required variables
4. Start server: `npm run dev`

### Frontend Setup
1. Navigate to frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/attendance_qr
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d