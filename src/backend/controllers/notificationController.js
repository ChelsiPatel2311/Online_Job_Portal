const Notification = require('../models/Notification');
const sendResponse = require('../utils/responseHandler');

// Get User Notifications
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 });
    sendResponse(res, 200, true, 'Notifications retrieved successfully', notifications);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Campus Notifications (for coordinator — sent by recruiters)
const getCampusNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const notifications = await Notification.find({
      userId,
      isCampusNotification: true,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    sendResponse(res, 200, true, 'Campus notifications retrieved', notifications);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Mark Notification as Read
const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return sendResponse(res, 404, false, 'Notification not found');
    }

    sendResponse(res, 200, true, 'Notification marked as read', notification);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Mark All Notifications as Read
const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user.userId;

    await Notification.updateMany({ userId, isRead: false }, { isRead: true });

    sendResponse(res, 200, true, 'All notifications marked as read');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Unread Notification Count
const getUnreadNotificationCount = async (req, res) => {
  try {
    const userId = req.user.userId;

    const count = await Notification.countDocuments({ userId, isRead: false });

    sendResponse(res, 200, true, 'Unread notification count retrieved successfully', { count });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  getUserNotifications,
  getCampusNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
};
