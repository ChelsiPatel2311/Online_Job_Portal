const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema(
  {
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Coordinator ID is required'],
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
    },
    driveDate: {
      type: Date,
      required: [true, 'Drive date is required'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
    },
    eligibleBranches: [String],
    minimumCriteria: {
      cgpa: Number,
      skills: [String],
    },
    numberOfVacancies: {
      type: Number,
      required: [true, 'Number of vacancies is required'],
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    selectionProcess: String,
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed'],
      default: 'upcoming',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
