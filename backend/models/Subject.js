const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['Theory', 'Lab', 'Project'],
    default: 'Theory'
  },
  classes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  }],
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for faster lookup
subjectSchema.index({ code: 1 });
subjectSchema.index({ staff: 1 });

// Virtuals for population
subjectSchema.virtual('staffInfo', {
  ref: 'User',
  localField: 'staff',
  foreignField: '_id',
  justOne: true
});

subjectSchema.virtual('classDetails', {
  ref: 'Class',
  localField: 'classes',
  foreignField: '_id'
});

// Method to format subject for dropdowns or reports
subjectSchema.methods.toDropdownFormat = function () {
  return {
    id: this._id.toString(),
    label: `${this.name} (${this.code})`,
    type: this.type
  };
};

module.exports = mongoose.model('Subject', subjectSchema);
