const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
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
    gender:   { type: String, enum: ['Male', 'Female', 'Other'] },
    city:     String,
    state:    String,
    country:  String,
    profilePhoto: String,
    qualifications: [
      {
        qualification: {
          type: String,
          enum: ['10th', '12th', 'Diploma', 'Bachelor', 'Master', 'PhD'],
        },
        courseName:    String,
        specialization: String,
        collegeName:   String,
        boardName:     String,
        yearOfPassing: Number,
        percentage:    Number,
        cgpa:          Number,
      },
    ],
    technicalSkills: [String],
    softSkills:      [String],
    certifications:  [String],
    toolsKnown:      [String],
    experience: [
      {
        type: {
          type: String,
          enum: ['None', 'Internship', 'Full-time', 'Part-time', 'Freelance'],
        },
        companyName:     String,
        duration:        String,
        role:            String,
        responsibilities: String,
      },
    ],
    linkedinUrl:   String,
    githubUrl:     String,
    portfolioUrl:  String,
    languagesKnown: [String],
    achievements:  String,
    resumeUrl:     String,
    workStatus:    String,

    // ── Student-specific fields (optional — filled in PersonalDetails step) ──
    collegeName:  { type: String, default: '' },
    studentID:    { type: String, default: '' },
    enrollmentNo: { type: String, default: '' },
    course:       { type: String, default: '' },
    branch:       { type: String, default: '' },
    yearOfStudy:  { type: Number, default: 1, enum: [1, 2, 3, 4] },
    cgpa:         { type: Number, min: 0, max: 10, default: 0 },

    placementStatus: {
      type: String,
      enum: ['placed', 'unplaced', 'in-process'],
      default: 'unplaced',
    },
    profileCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
