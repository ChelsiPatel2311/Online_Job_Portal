const mongoose = require('mongoose');

const coordinatorProfileSchema = new mongoose.Schema(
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
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CollegeProfile',
    },
    collegeName: String,
    designation: String,
    department: String,
    expertise: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('CoordinatorProfile', coordinatorProfileSchema);
