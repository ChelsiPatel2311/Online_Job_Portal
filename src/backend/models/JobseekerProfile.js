const mongoose = require('mongoose');

const jobseekerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    city: String,
    state: String,
    country: String,
    profilePhoto: String,
    qualifications: [
      {
        qualification: {
          type: String,
          enum: ['10th', '12th', 'Diploma', 'Bachelor', 'Master', 'PhD'],
        },
        courseName: String,
        specialization: String,
        collegeName: String,
        boardName: String,
        yearOfPassing: Number,
        percentage: Number,
        cgpa: Number,
      },
    ],
    technicalSkills: [String],
    softSkills: [String],
    certifications: [String],
    toolsKnown: [String],
    experience: [
      {
        type: {
          type: String,
          enum: ['None', 'Internship', 'Full-time', 'Part-time', 'Freelance'],
        },
        companyName: String,
        duration: String,
        role: String,
        responsibilities: String,
      },
    ],
    linkedinUrl: String,
    githubUrl: String,
    portfolioUrl: String,
    languagesKnown: [String],
    achievements: String,
    resumeUrl: String,
    workStatus: {
      type: String,
      enum: ['Fresher', 'Experienced'],
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('JobseekerProfile', jobseekerProfileSchema);
