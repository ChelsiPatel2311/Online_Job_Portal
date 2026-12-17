const mongoose = require('mongoose');

const driveRequestSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    companyName:       { type: String, required: true },
    companyEmail:      { type: String },
    companyWebsite:    { type: String },
    industryType:      { type: String },
    jobTitle:          { type: String, required: true },
    jobDescription:    { type: String },
    numberOfVacancies: { type: Number, required: true },
    eligibleBranches:  [String],
    minimumCgpa:       { type: Number, default: 0 },
    requiredSkills:    [String],
    proposedDate:      { type: Date, required: true },
    venue:             { type: String },
    selectionProcess:  { type: String },
    salaryPackage:     { type: String },

    // Coordinator response
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    coordinatorNote: { type: String },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: { type: Date },

    // If approved, link to created placement drive
    placementDriveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementDrive',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DriveRequest', driveRequestSchema);
