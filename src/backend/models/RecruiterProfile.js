const mongoose = require('mongoose');

const recruiterProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    address: String,
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
    },
    companyEmail: {
      type: String,
      required: [true, 'Company email is required'],
    },
    companyWebsite: String,
    companyAddress: String,
    designation: {
      type: String,
      required: [true, 'Designation is required'],
    },
    industryType: String,
    companyDescription: String,
    foundedYear: Number,
    headOfficeLocation: String,
    socialMediaLinks: {
      linkedin: String,
      twitter: String,
      facebook: String,
    },
    ceoName: String,
    companyContactNumber: String,
    employeeCount: Number,
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    totalJobsPosted: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RecruiterProfile', recruiterProfileSchema);
