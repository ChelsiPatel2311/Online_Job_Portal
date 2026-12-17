const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status:    { type: String, required: true },
    note:      { type: String, default: ''   },
    changedAt: { type: Date,   default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job ID is required'],
    },
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Applicant ID is required'],
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume URL is required'],
    },
    applicationStatus: {
      type: String,
      enum: ['applied', 'shortlisted', 'rejected', 'selected'],
      default: 'applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    recruiterNote: {
      type: String,
      default: '',
    },
    // Full audit trail — one entry per status transition
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Auto-seed the initial 'applied' entry when a new application is created
applicationSchema.pre('save', function (next) {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: 'applied', note: 'Application submitted', changedAt: this.appliedDate || new Date() });
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
