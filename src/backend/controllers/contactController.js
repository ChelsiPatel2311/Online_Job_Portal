const ContactMessage = require('../models/ContactMessage');
const sendResponse = require('../utils/responseHandler');

// Create Contact Message
const createContactMessage = async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body;

    const contactMessage = new ContactMessage({
      fullName,
      email,
      subject,
      message,
      isReplied: false,
    });

    await contactMessage.save();
    sendResponse(res, 201, true, 'Message sent successfully', contactMessage);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Contact Messages
const getAllContactMessages = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const messages = await ContactMessage.find()
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await ContactMessage.countDocuments();

    sendResponse(res, 200, true, 'Contact messages retrieved successfully', {
      messages,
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

// Mark as Replied
const markAsReplied = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await ContactMessage.findByIdAndUpdate(
      messageId,
      { isReplied: true },
      { new: true }
    );

    if (!message) {
      return sendResponse(res, 404, false, 'Message not found');
    }

    sendResponse(res, 200, true, 'Message marked as replied', message);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createContactMessage,
  getAllContactMessages,
  markAsReplied,
};
