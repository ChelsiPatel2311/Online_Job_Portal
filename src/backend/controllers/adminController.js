const User = require('../models/User');
const RecruiterProfile = require('../models/RecruiterProfile');
const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const sendResponse = require('../utils/responseHandler');

// Get All Users
const getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;
    const query = role ? { role } : {};

    const users = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    sendResponse(res, 200, true, 'Users retrieved successfully', {
      users: users.map((u) => ({
        id: u._id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        isVerified: u.isVerified,
        isActive: u.isActive,
        lastLogin: u.lastLogin,
        createdAt: u.createdAt,
      })),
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

// Get User by ID
const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    sendResponse(res, 200, true, 'User retrieved successfully', {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Update User Status
const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    );

    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    sendResponse(res, 200, true, 'User status updated successfully', user);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Delete User
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    await User.findByIdAndDelete(userId);

    sendResponse(res, 200, true, 'User deleted successfully');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Recruiters
const getRecruiters = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const recruiters = await RecruiterProfile.find()
      .populate('userId', 'email isVerified')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await RecruiterProfile.countDocuments();

    sendResponse(res, 200, true, 'Recruiters retrieved successfully', {
      recruiters,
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

// Verify Recruiter
const verifyRecruiter = async (req, res) => {
  try {
    const { recruiterId } = req.params;

    const recruiter = await RecruiterProfile.findByIdAndUpdate(
      recruiterId,
      { isVerified: true, verificationStatus: 'verified' },
      { new: true }
    );

    if (!recruiter) {
      return sendResponse(res, 404, false, 'Recruiter not found');
    }

    sendResponse(res, 200, true, 'Recruiter verified successfully', recruiter);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Students (with full profile data)
const getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 15, branch, placementStatus } = req.query;
    const skip = (page - 1) * limit;

    // Build profile filter
    const profileFilter = {};
    if (branch)          profileFilter.branch          = branch;
    if (placementStatus) profileFilter.placementStatus = placementStatus;

    // Get student profiles with user data populated
    const profiles = await StudentProfile.find(profileFilter)
      .populate('userId', 'fullName email isVerified isActive createdAt')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await StudentProfile.countDocuments(profileFilter);

    sendResponse(res, 200, true, 'Students retrieved successfully', {
      students: profiles,
      pagination: {
        page:  parseInt(page),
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

// Get Statistics
const getStatistics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalJobseekers = await User.countDocuments({ role: 'jobseeker' });

    sendResponse(res, 200, true, 'Statistics retrieved successfully', {
      totalUsers,
      totalJobs,
      totalApplications,
      totalRecruiters,
      totalStudents,
      totalJobseekers,
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getRecruiters,
  verifyRecruiter,
  getStatistics,
  getAllStudents,
};
