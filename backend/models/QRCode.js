const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema({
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
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  qrData: {
    type: String,
    required: true,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 } // TTL index: auto-delete after expiry
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient lookups
qrCodeSchema.index({ class: 1, subject: 1, date: 1 });
qrCodeSchema.index({ staff: 1, date: 1 });

// Virtuals for easy population
qrCodeSchema.virtual('subjectInfo', {
  ref: 'Subject',
  localField: 'subject',
  foreignField: '_id',
  justOne: true
});

qrCodeSchema.virtual('classInfo', {
  ref: 'Class',
  localField: 'class',
  foreignField: '_id',
  justOne: true
});

// Method to generate QR payload string
qrCodeSchema.methods.generatePayload = function () {
  return JSON.stringify({
    qrId: this._id.toString(),
    subject: this.subject.toString(),
    class: this.class.toString(),
    date: this.date.toISOString().split('T')[0]
  });
};

module.exports = mongoose.model('QRCode', qrCodeSchema);
