const mongoose = require('mongoose');

const previousScheduleSchema = new mongoose.Schema(
  {
    interviewDate: { type: Date },
    interviewTime: { type: String },
    reason:        { type: String, default: '' },
    changedAt:     { type: Date, default: Date.now },
  },
  { _id: false }
);

const INTERVIEW_STATUSES = ['scheduled', 'rescheduled', 'completed', 'cancelled', 'no-show'];

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: [true, 'Application ID is required'],
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter ID is required'],
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Candidate ID is required'],
    },
    candidateType: {
      type: String,
      enum: ['student', 'jobseeker'],
    },

    // Job the interview is for — position and company are denormalised so the
    // candidate dashboard and emails can render without extra lookups.
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
    },
    jobTitle:   { type: String, default: '' },
    companyName:{ type: String, default: '' },

    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    interviewTime: {
      type: String,
      required: [true, 'Interview time is required'],
    },
    duration: {
      type: Number,
      default: 30,
      min: [5, 'Duration must be at least 5 minutes'],
      max: [480, 'Duration cannot exceed 8 hours'],
    },
    timezone: { type: String, default: 'Asia/Kolkata' },

    // Interview type — `mode` is the original field name, kept so existing
    // documents and API consumers keep working.
    mode: {
      type: String,
      enum: ['online', 'offline'],
      required: [true, 'Interview mode is required'],
    },

    // Online-only fields
    meetingPlatform: { type: String, default: 'Google Meet' },
    meetingLink:     { type: String },

    // Offline-only fields
    location:      { type: String },
    contactPerson: { type: String, default: '' },
    contactNumber: { type: String, default: '' },
    room:          { type: String, default: '' },

    // Legacy field — older documents stored the meet link or address here.
    venue: String,

    instructions: { type: String, default: '' },

    status: {
      type: String,
      enum: INTERVIEW_STATUSES,
      default: 'scheduled',
    },

    aiMatchScore:      { type: Number, min: 0, max: 100 },
    questions:         { type: [String], default: [] },
    // Question + suggested model answer pairs. SECURITY: `answer` is
    // RECRUITER-ONLY — every candidate-facing API strips it before responding.
    qaItems: {
      type: [
        {
          _id: false,
          question: { type: String, required: true, maxlength: [600, 'Question too long'] },
          answer:   { type: String, default: '', maxlength: [3000, 'Answer too long'] },
        },
      ],
      default: [],
    },
    feedback:          String,
    cancellationReason:{ type: String, default: '' },
    rescheduleReason:  { type: String, default: '' },
    previousSchedule:  { type: [previousScheduleSchema], default: [] },

    emailSent:    { type: Boolean, default: false },
    emailSentAt:  { type: Date },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Legacy documents only have `venue`. Mirror it into the typed field so
// validation passes when an old interview is cancelled or rescheduled.
interviewSchema.pre('validate', function (next) {
  if (this.venue) {
    if (this.mode === 'online' && !this.meetingLink) this.meetingLink = this.venue;
    if (this.mode === 'offline' && !this.location) this.location = this.venue;
  }
  next();
});

interviewSchema.path('meetingLink').validate(function (value) {
  return this.mode !== 'online' || !!value;
}, 'Meeting link is required for online interviews');

interviewSchema.path('location').validate(function (value) {
  return this.mode !== 'offline' || !!value;
}, 'Location is required for offline interviews');

interviewSchema.path('companyName').validate(function (value) {
  return this.mode !== 'offline' || !!value;
}, 'Company name is required for offline interviews');

module.exports = mongoose.model('Interview', interviewSchema);
module.exports.INTERVIEW_STATUSES = INTERVIEW_STATUSES;
