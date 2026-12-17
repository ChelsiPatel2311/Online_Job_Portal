const JobseekerProfile = require('../models/JobseekerProfile');
const StudentProfile   = require('../models/StudentProfile');
const User             = require('../models/User');
const sendResponse     = require('../utils/responseHandler');

// ── Helper: parse JSON arrays from request body ───────────────────────────────
const parseArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return val.split(',').map(s => s.trim()).filter(Boolean); }
  }
  return [];
};

// ── GET /profile/me — works for both jobseeker and student ────────────────────
const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const role   = req.user.role;

    // Get user basic info
    const user = await User.findById(userId).select('fullName email role createdAt lastLogin');

    let profile = null;
    if (role === 'student') {
      profile = await StudentProfile.findOne({ userId });
    } else {
      profile = await JobseekerProfile.findOne({ userId });
    }

    // Merge user info into profile response
    const responseData = {
      // User basic info
      fullName:  user?.fullName  || '',
      email:     user?.email     || '',
      role:      user?.role      || role,
      createdAt: user?.createdAt || null,
      lastLogin: user?.lastLogin || null,
      // Profile data (null if not created yet)
      profile: profile || null,
      profileExists: !!profile,
    };

    sendResponse(res, 200, true, 'Profile retrieved successfully', responseData);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Create or Update Jobseeker Profile ───────────────────────────────────────
const createJobseekerProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      contactNumber, gender, city, state, country,
      linkedinUrl, githubUrl, portfolioUrl,
      languagesKnown, achievements, resumeUrl, workStatus,
    } = req.body;

    const qualifications  = parseArray(req.body.qualifications);
    const technicalSkills = parseArray(req.body.technicalSkills);
    const softSkills      = parseArray(req.body.softSkills);
    const certifications  = parseArray(req.body.certifications);
    const toolsKnown      = parseArray(req.body.toolsKnown);
    const experience      = parseArray(req.body.experience);
    const langArray       = Array.isArray(languagesKnown)
      ? languagesKnown
      : (languagesKnown || '').split(',').map(s => s.trim()).filter(Boolean);

    const fields = {
      contactNumber, gender, city, state, country,
      technicalSkills, softSkills,
      certifications, toolsKnown,
      linkedinUrl, githubUrl, portfolioUrl,
      languagesKnown: langArray,
      achievements, workStatus,
      profileCompleted: true,
    };
    if (Object.prototype.hasOwnProperty.call(req.body, 'qualifications')) fields.qualifications = qualifications;
    if (Object.prototype.hasOwnProperty.call(req.body, 'experience')) fields.experience = experience;
    if (Object.prototype.hasOwnProperty.call(req.body, 'resumeUrl') && resumeUrl) fields.resumeUrl = resumeUrl;

    let profile = await JobseekerProfile.findOne({ userId });
    if (profile) {
      Object.assign(profile, fields);
    } else {
      profile = new JobseekerProfile({ userId, qualifications, experience, ...fields });
    }

    await profile.save();
    sendResponse(res, 201, true, 'Profile saved successfully', profile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Get Jobseeker Profile ─────────────────────────────────────────────────────
const getJobseekerProfile = async (req, res) => {
  try {
    const userId  = req.user.userId;
    const profile = await JobseekerProfile.findOne({ userId });
    if (!profile) return sendResponse(res, 404, false, 'Profile not found');
    sendResponse(res, 200, true, 'Profile retrieved successfully', profile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Create or Update Student Profile ─────────────────────────────────────────
const createStudentProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      contactNumber, gender, city, state, country,
      linkedinUrl, githubUrl, portfolioUrl,
      languagesKnown, achievements, resumeUrl, workStatus,
      collegeName, studentID, enrollmentNo, course, branch, yearOfStudy, cgpa,
    } = req.body;

    const qualifications  = parseArray(req.body.qualifications);
    const technicalSkills = parseArray(req.body.technicalSkills);
    const softSkills      = parseArray(req.body.softSkills);
    const certifications  = parseArray(req.body.certifications);
    const toolsKnown      = parseArray(req.body.toolsKnown);
    const experience      = parseArray(req.body.experience);
    const langArray       = Array.isArray(languagesKnown)
      ? languagesKnown
      : (languagesKnown || '').split(',').map(s => s.trim()).filter(Boolean);

    const fields = {
      contactNumber, gender, city, state, country,
      technicalSkills, softSkills,
      certifications, toolsKnown,
      linkedinUrl, githubUrl, portfolioUrl,
      languagesKnown: langArray,
      achievements, workStatus,
      collegeName:  collegeName  || '',
      studentID:    studentID    || '',
      enrollmentNo: enrollmentNo || '',
      course:       course       || '',
      branch:       branch       || '',
      yearOfStudy:  parseInt(yearOfStudy) || 1,
      cgpa:         parseFloat(cgpa)      || 0,
      profileCompleted: true,
    };
    if (Object.prototype.hasOwnProperty.call(req.body, 'qualifications')) fields.qualifications = qualifications;
    if (Object.prototype.hasOwnProperty.call(req.body, 'experience')) fields.experience = experience;
    if (Object.prototype.hasOwnProperty.call(req.body, 'resumeUrl') && resumeUrl) fields.resumeUrl = resumeUrl;

    let profile = await StudentProfile.findOne({ userId });
    if (profile) {
      Object.assign(profile, fields);
    } else {
      profile = new StudentProfile({ userId, qualifications, experience, ...fields });
    }

    await profile.save();
    sendResponse(res, 201, true, 'Profile saved successfully', profile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Get Student Profile ───────────────────────────────────────────────────────
const getStudentProfile = async (req, res) => {
  try {
    const userId  = req.user.userId;
    const profile = await StudentProfile.findOne({ userId });
    if (!profile) return sendResponse(res, 404, false, 'Profile not found');
    sendResponse(res, 200, true, 'Profile retrieved successfully', profile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Upload Resume ─────────────────────────────────────────────────────────────
const uploadResume = async (req, res) => {
  try {
    const userId = req.user.userId;
    if (!req.file) return sendResponse(res, 400, false, 'No file uploaded');

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    let profile = await JobseekerProfile.findOne({ userId });
    if (profile) {
      profile.resumeUrl = resumeUrl;
      await profile.save();
      return sendResponse(res, 200, true, 'Resume uploaded', { resumeUrl });
    }

    profile = await StudentProfile.findOne({ userId });
    if (profile) {
      profile.resumeUrl = resumeUrl;
      await profile.save();
      return sendResponse(res, 200, true, 'Resume uploaded', { resumeUrl });
    }

    sendResponse(res, 404, false, 'Profile not found. Create your profile first.');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Update Profile Photo ──────────────────────────────────────────────────────
const updateProfilePhoto = async (req, res) => {
  try {
    const userId       = req.user.userId;
    const profilePhoto = req.file ? `/uploads/${req.file.filename}` : null;

    let profile = await JobseekerProfile.findOne({ userId });
    if (profile) {
      profile.profilePhoto = profilePhoto;
      await profile.save();
      return sendResponse(res, 200, true, 'Profile photo updated', profile);
    }

    profile = await StudentProfile.findOne({ userId });
    if (profile) {
      profile.profilePhoto = profilePhoto;
      await profile.save();
      return sendResponse(res, 200, true, 'Profile photo updated', profile);
    }

    sendResponse(res, 404, false, 'Profile not found');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  getMyProfile,
  createJobseekerProfile,
  getJobseekerProfile,
  createStudentProfile,
  getStudentProfile,
  uploadResume,
  updateProfilePhoto,
};
