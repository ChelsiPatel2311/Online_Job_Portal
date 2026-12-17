const mongoose = require('mongoose');

const collegeProfileSchema = new mongoose.Schema(
  {
    collegeName: {
      type: String,
      required: [true, 'College name is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
    },
    website: String,
    address: String,
    city: String,
    state: String,
    country: String,
    contactNumber: String,
    logo: String,
    affiliatedUniversity: String,
    courses: [String],
    totalStudents: Number,
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CollegeProfile', collegeProfileSchema);
