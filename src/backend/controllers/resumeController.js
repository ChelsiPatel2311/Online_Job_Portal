const Resume = require('../models/Resume');
const sendResponse = require('../utils/responseHandler');

// GET /api/resumes
const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.userId }).sort({ updatedAt: -1 });
    res.json({ success: true, count: resumes.length, data: resumes });
  } catch (err) { sendResponse(res, 500, false, err.message); }
};

// GET /api/resumes/:id
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!resume) return sendResponse(res, 404, false, 'Resume not found');
    res.json({ success: true, data: resume });
  } catch (err) { sendResponse(res, 500, false, err.message); }
};

// POST /api/resumes
const createResume = async (req, res) => {
  try {
    const { title, templateId, personalInfo } = req.body;
    if (!title) return sendResponse(res, 400, false, 'Title is required');
    if (!templateId) return sendResponse(res, 400, false, 'Template is required');
    const resume = await Resume.create({
      userId: req.user.userId,
      userRole: req.user.role,
      ...req.body,
    });
    res.status(201).json({ success: true, data: resume });
  } catch (err) { sendResponse(res, 500, false, err.message); }
};

// PUT /api/resumes/:id
const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!resume) return sendResponse(res, 404, false, 'Resume not found');
    res.json({ success: true, data: resume });
  } catch (err) { sendResponse(res, 500, false, err.message); }
};

// DELETE /api/resumes/:id
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!resume) return sendResponse(res, 404, false, 'Resume not found');
    res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (err) { sendResponse(res, 500, false, err.message); }
};

module.exports = { getMyResumes, getResume, createResume, updateResume, deleteResume };