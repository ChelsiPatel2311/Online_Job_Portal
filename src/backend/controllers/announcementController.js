const Announcement = require('../models/Announcement');
const sendResponse = require('../utils/responseHandler');

// Create Announcement
const createAnnouncement = async (req, res) => {
  try {
    const adminId = req.user.userId;
    const { title, description, recipients } = req.body;

    const announcement = new Announcement({
      title,
      description,
      recipients:
        recipients && recipients.length > 0
          ? recipients
          : ['all'],
      adminId,
      isActive: true,
    });

    await announcement.save();
    sendResponse(res, 201, true, 'Announcement created successfully', announcement);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Announcements
const getAllAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const announcements = await Announcement.find()
      .populate('adminId', 'fullName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Announcement.countDocuments();

    sendResponse(res, 200, true, 'Announcements retrieved successfully', {
      announcements,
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

// Get Announcement by ID
const getAnnouncementById = async (req, res) => {
  try {
    const { announcementId } = req.params;

    const announcement = await Announcement.findById(announcementId)
      .populate('adminId', 'fullName email');

    if (!announcement) {
      return sendResponse(res, 404, false, 'Announcement not found');
    }

    sendResponse(res, 200, true, 'Announcement retrieved successfully', announcement);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Update Announcement
const updateAnnouncement = async (req, res) => {
  try {
    const { announcementId } = req.params;
    const { title, description, isActive } = req.body;

    const announcement = await Announcement.findById(announcementId);

    if (!announcement) {
      return sendResponse(res, 404, false, 'Announcement not found');
    }

    if (title) announcement.title = title;
    if (description) announcement.description = description;
    if (isActive !== undefined) announcement.isActive = isActive;

    await announcement.save();
    sendResponse(res, 200, true, 'Announcement updated successfully', announcement);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Delete Announcement
const deleteAnnouncement = async (req, res) => {
  try {
    const { announcementId } = req.params;

    await Announcement.findByIdAndDelete(announcementId);
    sendResponse(res, 200, true, 'Announcement deleted successfully');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
};
