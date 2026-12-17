const Complaint = require('../models/Complaint');
const sendResponse = require('../utils/responseHandler');

// Create Complaint
const createComplaint = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, description, category } = req.body;

    const complaint = new Complaint({
      userId,
      title,
      description,
      category,
      status: 'open',
    });

    await complaint.save();
    sendResponse(res, 201, true, 'Complaint created successfully', complaint);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Complaints
const getAllComplaints = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;
    const query = status ? { status } : {};

    const complaints = await Complaint.find(query)
      .populate('userId', 'fullName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Complaint.countDocuments(query);

    sendResponse(res, 200, true, 'Complaints retrieved successfully', {
      complaints,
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

// Get Complaint by ID
const getComplaintById = async (req, res) => {
  try {
    const { complaintId } = req.params;

    const complaint = await Complaint.findById(complaintId)
      .populate('userId', 'fullName email');

    if (!complaint) {
      return sendResponse(res, 404, false, 'Complaint not found');
    }

    sendResponse(res, 200, true, 'Complaint retrieved successfully', complaint);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Update Complaint Status
const updateComplaintStatus = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { status, adminNote } = req.body;

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return sendResponse(res, 404, false, 'Complaint not found');
    }

    complaint.status = status;
    if (adminNote) {
      complaint.adminNote = adminNote;
    }
    await complaint.save();

    sendResponse(res, 200, true, 'Complaint updated successfully', complaint);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get User Complaints
const getUserComplaints = async (req, res) => {
  try {
    const userId = req.user.userId;

    const complaints = await Complaint.find({ userId }).sort({ createdAt: -1 });

    sendResponse(res, 200, true, 'Complaints retrieved successfully', complaints);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  getUserComplaints,
};
