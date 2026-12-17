const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requiredSkills: [String],
    experienceRequired: {
      type: String,
      required: [true, 'Experience required is required'],
    },
    qualificationRequired: {
      type: String,
      required: [true, 'Qualification required is required'],
    },
    salaryRange: {
      min: Number,
      max: Number,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'contract'],
      required: [true, 'Employment type is required'],
    },
    numberOfVacancies: {
      type: Number,
      required: [true, 'Number of vacancies is required'],
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    jobStatus: {
      type: String,
      enum: ['active', 'expired', 'rejected', 'pending'],
      default: 'pending',
    },
    postedDate: {
      type: Date,
      default: Date.now,
    },
    category: [String],
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
    },

    // Renewal history — when a deadline passes WITHOUT the vacancy being
    // filled, the recruiter gets an email and can renew with a new deadline.
    // Each renewal is recorded so the cycle is auditable.
    renewals: {
      type: [
        {
          _id: false,
          previousDeadline: Date,
          newDeadline:      Date,
          renewedAt:        { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    // When the expiry reminder email was last sent — one email per expiry
    // cycle; a renewal clears it and starts a fresh cycle.
    expiryNotifiedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
