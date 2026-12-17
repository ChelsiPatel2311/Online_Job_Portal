const CoordinatorProfile = require('../models/CoordinatorProfile');
const PlacementDrive = require('../models/PlacementDrive');
const StudentProfile = require('../models/StudentProfile');
const sendResponse = require('../utils/responseHandler');

// Create Coordinator Profile
const createCoordinatorProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { fullName, contactNumber, college, designation, department, expertise } = req.body;

    let coordinatorProfile = await CoordinatorProfile.findOne({ userId });

    if (coordinatorProfile) {
      coordinatorProfile = Object.assign(coordinatorProfile, {
        fullName,
        contactNumber,
        college,
        designation,
        department,
        expertise,
      });
    } else {
      coordinatorProfile = new CoordinatorProfile({
        userId,
        fullName,
        contactNumber,
        college,
        designation,
        department,
        expertise,
      });
    }

    await coordinatorProfile.save();
    sendResponse(res, 201, true, 'Coordinator profile created successfully', coordinatorProfile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Coordinator Profile
const getCoordinatorProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const coordinatorProfile = await CoordinatorProfile.findOne({ userId });

    if (!coordinatorProfile) {
      return sendResponse(res, 404, false, 'Coordinator profile not found');
    }

    sendResponse(res, 200, true, 'Coordinator profile retrieved successfully', coordinatorProfile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Create Placement Drive
const createPlacementDrive = async (req, res) => {
  try {
    const coordinatorId = req.user.userId;
    const {
      companyName,
      driveDate,
      venue,
      eligibleBranches,
      minimumCriteria,
      numberOfVacancies,
      applicationDeadline,
      selectionProcess,
    } = req.body;

    const placementDrive = new PlacementDrive({
      coordinatorId,
      companyName,
      driveDate,
      venue,
      eligibleBranches,
      minimumCriteria,
      numberOfVacancies,
      applicationDeadline,
      selectionProcess,
      status: 'upcoming',
    });

    await placementDrive.save();
    sendResponse(res, 201, true, 'Placement drive created successfully', placementDrive);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Placement Drives
const getAllPlacementDrives = async (req, res) => {
  try {
    const placementDrives = await PlacementDrive.find()
      .populate('coordinatorId', 'fullName email')
      .sort({ driveDate: 1 });

    sendResponse(res, 200, true, 'Placement drives retrieved successfully', placementDrives);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Coordinator Placement Drives
const getCoordinatorPlacementDrives = async (req, res) => {
  try {
    const coordinatorId = req.user.userId;

    const placementDrives = await PlacementDrive.find({ coordinatorId }).sort({
      driveDate: 1,
    });

    sendResponse(res, 200, true, 'Placement drives retrieved successfully', placementDrives);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Update Placement Drive
const updatePlacementDrive = async (req, res) => {
  try {
    const { driveId } = req.params;
    const coordinatorId = req.user.userId;

    const placementDrive = await PlacementDrive.findById(driveId);

    if (!placementDrive) {
      return sendResponse(res, 404, false, 'Placement drive not found');
    }

    if (placementDrive.coordinatorId.toString() !== coordinatorId) {
      return sendResponse(res, 403, false, 'Not authorized to update this drive');
    }

    Object.assign(placementDrive, req.body);
    await placementDrive.save();

    sendResponse(res, 200, true, 'Placement drive updated successfully', placementDrive);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Students for Placement Drive
const getStudentsForPlacementDrive = async (req, res) => {
  try {
    const { driveId } = req.params;

    const placementDrive = await PlacementDrive.findById(driveId);

    if (!placementDrive) {
      return sendResponse(res, 404, false, 'Placement drive not found');
    }

    const students = await StudentProfile.find({
      branch: { $in: placementDrive.eligibleBranches },
    });

    sendResponse(res, 200, true, 'Students retrieved successfully', students);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Students
const getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const students = await StudentProfile.find()
      .populate('userId', 'fullName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await StudentProfile.countDocuments();

    sendResponse(res, 200, true, 'Students retrieved successfully', {
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createCoordinatorProfile,
  getCoordinatorProfile,
  createPlacementDrive,
  getAllPlacementDrives,
  getCoordinatorPlacementDrives,
  updatePlacementDrive,
  getStudentsForPlacementDrive,
  getAllStudents,
};
