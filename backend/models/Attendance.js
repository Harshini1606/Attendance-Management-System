const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Refers to student user
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['present', 'absent'],
    default: 'present'
  },
  scannedAt: {
    type: Date,
    default: Date.now
  },
  qrCode: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QRCode'
  }
}, {
  timestamps: true
});

// Prevent duplicate attendance entries for same student, subject, class, and date
attendanceSchema.index({ student: 1, subject: 1, class: 1, date: 1 }, { unique: true });

// Indexes for reporting and filtering
attendanceSchema.index({ class: 1, date: 1 });
attendanceSchema.index({ subject: 1, date: 1 });
attendanceSchema.index({ student: 1, date: 1 });

// Virtuals for easy access to populated fields
attendanceSchema.virtual('studentInfo', {
  ref: 'User',
  localField: 'student',
  foreignField: '_id',
  justOne: true
});

attendanceSchema.virtual('subjectInfo', {
  ref: 'Subject',
  localField: 'subject',
  foreignField: '_id',
  justOne: true
});

// Method to format attendance for reports
attendanceSchema.methods.toReportFormat = function () {
  return {
    studentId: this.student.toString(),
    subjectId: this.subject.toString(),
    classId: this.class.toString(),
    date: this.date.toISOString().split('T')[0],
    status: this.status,
    scannedAt: this.scannedAt
  };
};

module.exports = mongoose.model('Attendance', attendanceSchema);
