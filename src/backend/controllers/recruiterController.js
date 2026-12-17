const RecruiterProfile = require('../models/RecruiterProfile');
const Job              = require('../models/Job');
const Application      = require('../models/Application');
const Notification     = require('../models/Notification');
const User             = require('../models/User');
const sendEmail        = require('../utils/sendEmail');
const sendResponse     = require('../utils/responseHandler');

// ── Email template for campus notification ────────────────────────────────────
const campusNotifEmailTemplate = (coordinatorName, recruiterName, title, message, type, sentAt) => `
<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f9ff;margin:0;padding:20px}
  .container{max-width:540px;margin:0 auto;background:white;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);overflow:hidden}
  .header{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:28px;text-align:center}
  .header h1{color:white;margin:0;font-size:20px;font-weight:800}
  .header p{color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px}
  .body{padding:28px}
  .meta{background:#f0f0ff;border-left:4px solid #667eea;border-radius:8px;padding:14px 18px;margin:16px 0}
  .meta p{margin:0 0 6px;font-size:13px;color:#555}
  .meta p:last-child{margin:0}
  .msg-box{background:#f8f9ff;border:1px solid #e8eaf0;border-radius:8px;padding:16px 18px;margin:16px 0;font-size:14px;color:#333;line-height:1.7;white-space:pre-line}
  .footer{background:#f8f9ff;padding:14px;text-align:center;color:#999;font-size:12px}
  .badge{display:inline-block;padding:3px 10px;border-radius:8px;font-size:11px;font-weight:700;text-transform:uppercase}
</style></head><body>
<div class="container">
  <div class="header">
    <h1>Campus Notification</h1>
    <p>From Recruiter Dashboard</p>
  </div>
  <div class="body">
    <p style="color:#333;font-size:15px">Dear <strong>${coordinatorName}</strong>,</p>
    <p style="color:#555;font-size:14px">You have received a new campus notification from recruiter <strong>${recruiterName}</strong>.</p>
    <div class="meta">
      <p><strong>Title:</strong> ${title}</p>
      <p><strong>Type:</strong> <span class="badge" style="background:#e8eaf0;color:#555">${type}</span></p>
      <p><strong>Sent By:</strong> ${recruiterName}</p>
      <p><strong>Date &amp; Time:</strong> ${sentAt}</p>
    </div>
    <div style="font-weight:700;color:#1a1a2e;font-size:13px;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.5px">Message</div>
    <div class="msg-box">${message}</div>
    <p style="color:#555;font-size:13px;margin-top:20px">Please log in to your Coordinator Dashboard to view and respond to this notification.</p>
  </div>
  <div class="footer">&copy; ${new Date().getFullYear()} JobPortal &mdash; SRIMCA, Uka Tarsadia University</div>
</div></body></html>`;

// Create Recruiter Profile
const createRecruiterProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      fullName,
      email,
      mobileNumber,
      gender,
      address,
      companyName,
      companyEmail,
      companyWebsite,
      companyAddress,
      designation,
      industryType,
      companyDescription,
      foundedYear,
      headOfficeLocation,
      socialMediaLinks,
      ceoName,
      companyContactNumber,
      employeeCount,
    } = req.body;

    let recruiterProfile = await RecruiterProfile.findOne({ userId });

    if (recruiterProfile) {
      recruiterProfile = Object.assign(recruiterProfile, {
        fullName,
        email,
        mobileNumber,
        gender,
        address,
        companyName,
        companyEmail,
        companyWebsite,
        companyAddress,
        designation,
        industryType,
        companyDescription,
        foundedYear,
        headOfficeLocation,
        socialMediaLinks,
        ceoName,
        companyContactNumber,
        employeeCount,
      });
    } else {
      recruiterProfile = new RecruiterProfile({
        userId,
        fullName,
        email,
        mobileNumber,
        gender,
        address,
        companyName,
        companyEmail,
        companyWebsite,
        companyAddress,
        designation,
        industryType,
        companyDescription,
        foundedYear,
        headOfficeLocation,
        socialMediaLinks,
        ceoName,
        companyContactNumber,
        employeeCount,
      });
    }

    await recruiterProfile.save();
    sendResponse(res, 201, true, 'Recruiter profile created successfully', recruiterProfile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Recruiter Profile
const getRecruiterProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const recruiterProfile = await RecruiterProfile.findOne({ userId });

    if (!recruiterProfile) {
      return sendResponse(res, 404, false, 'Recruiter profile not found');
    }

    sendResponse(res, 200, true, 'Recruiter profile retrieved successfully', recruiterProfile);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Recruiter Dashboard
const getRecruiterDashboard = async (req, res) => {
  try {
    const recruiterId = req.user.userId;

    const totalJobs = await Job.countDocuments({ recruiterId });
    const totalApplications = await Application.countDocuments({
      jobId: { $in: await Job.find({ recruiterId }).select('_id') },
    });
    const recentJobs = await Job.find({ recruiterId })
      .sort({ createdAt: -1 })
      .limit(5);

    sendResponse(res, 200, true, 'Dashboard data retrieved successfully', {
      totalJobs,
      totalApplications,
      recentJobs,
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Send Notification
const sendNotification = async (req, res) => {
  try {
    const { userId, title, message, type } = req.body;

    // Record who sent it so the candidate's UI can show "From: <name>"
    const sender = await User.findById(req.user.userId).select('fullName');

    const notification = new Notification({
      userId,
      title,
      message,
      type,
      sentBy:     req.user.userId,
      sentByName: sender?.fullName || '',
    });

    await notification.save();

    sendResponse(res, 201, true, 'Notification sent successfully', notification);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Candidate List for Job
const getCandidateListForJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const applications = await Application.find({ jobId })
      .populate('applicantId', 'fullName email')
      .sort({ appliedDate: -1 });

    sendResponse(res, 200, true, 'Candidate list retrieved successfully', applications);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Send Campus Notification (Recruiter → All Coordinators) ──────────────────
const sendCampusNotification = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const { title, message, type = 'announcement' } = req.body;

    if (!title || !title.trim())   return sendResponse(res, 400, false, 'Title is required');
    if (!message || !message.trim()) return sendResponse(res, 400, false, 'Message is required');

    // Get recruiter info
    const recruiter = await User.findById(recruiterId).select('fullName email');
    const recruiterName = recruiter?.fullName || 'Recruiter';

    // Find all active coordinators
    const coordinators = await User.find({ role: 'coordinator', isActive: true }).select('fullName email');

    if (coordinators.length === 0) {
      return sendResponse(res, 404, false, 'No active coordinators found');
    }

    const sentAt = new Date().toLocaleString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

    // Create in-app notification for each coordinator + send email
    const results = await Promise.allSettled([
      ...coordinators.map(coord =>
        Notification.create({
          userId:               coord._id,
          title,
          message,
          type:                 ['application','interview','announcement','complaint','urgent'].includes(type) ? type : 'announcement',
          sentBy:               recruiterId,
          sentByName:           recruiterName,
          isCampusNotification: true,
          isRead:               false,
        })
      ),
      ...coordinators.map(coord =>
        sendEmail(
          coord.email,
          `Campus Notification: ${title} — from ${recruiterName}`,
          campusNotifEmailTemplate(
            coord.fullName || 'Coordinator',
            recruiterName,
            title,
            message,
            type,
            sentAt
          )
        )
      ),
    ]);

    const notifsSaved = results.slice(0, coordinators.length).filter(r => r.status === 'fulfilled').length;
    console.log(`Campus notification sent to ${notifsSaved}/${coordinators.length} coordinators by ${recruiterName}`);

    sendResponse(res, 201, true, `Campus notification sent to ${coordinators.length} coordinator(s) successfully`, {
      sentTo: coordinators.length,
      title,
      type,
    });
  } catch (error) {
    console.error('sendCampusNotification error:', error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Get recruiter's own sent campus notifications ─────────────────────────────
const getMyCampusNotifications = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Find notifications sent by this recruiter to coordinators
    const notifications = await Notification.find({
      sentBy:               recruiterId,
      isCampusNotification: true,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Deduplicate by title+createdAt (since one send creates N docs for N coordinators)
    const seen = new Set();
    const unique = notifications.filter(n => {
      const key = `${n.title}__${n.createdAt.toISOString()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    sendResponse(res, 200, true, 'Campus notifications retrieved', unique);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
};

// ── Get Recruiter Placement Stats (aggregate across all jobs) ────────────────
const getRecruiterPlacementStats = async (req, res) => {
  try {
    const recruiterId = req.user.userId;

    // All jobs belonging to this recruiter
    const jobs = await Job.find({ recruiterId });
    const jobIds = jobs.map(j => j._id);

    if (jobIds.length === 0) {
      return sendResponse(res, 200, true, 'Placement stats retrieved', {
        summary: { totalJobs: 0, totalApplications: 0, shortlisted: 0, selected: 0, rejected: 0, placementRate: '0.0', conversionRate: '0.0' },
        perJob: [],
        recentSelected: [],
      });
    }

    // All applications across those jobs
    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate('jobId',       'title companyName location')
      .populate('applicantId', 'fullName email');

    const total       = applications.length;
    const shortlisted = applications.filter(a => a.applicationStatus === 'shortlisted').length;
    const selected    = applications.filter(a => a.applicationStatus === 'selected').length;
    const rejected    = applications.filter(a => a.applicationStatus === 'rejected').length;
    const placementRate  = total       > 0 ? ((selected / total)       * 100).toFixed(1) : '0.0';
    const conversionRate = shortlisted > 0 ? ((selected / shortlisted) * 100).toFixed(1) : '0.0';

    // Per-job breakdown
    const perJob = jobs.map(job => {
      const jobApps = applications.filter(a => String(a.jobId?._id || a.jobId) === String(job._id));
      const s = jobApps.filter(a => a.applicationStatus === 'shortlisted').length;
      const sel = jobApps.filter(a => a.applicationStatus === 'selected').length;
      const rej = jobApps.filter(a => a.applicationStatus === 'rejected').length;
      return {
        jobId:       job._id,
        title:       job.title,
        companyName: job.companyName,
        location:    job.location,
        jobStatus:   job.jobStatus,
        total:       jobApps.length,
        shortlisted: s,
        selected:    sel,
        rejected:    rej,
        rate:        jobApps.length > 0 ? ((sel / jobApps.length) * 100).toFixed(1) : '0.0',
      };
    }).sort((a, b) => b.total - a.total);

    // 10 most recently selected candidates
    const recentSelected = applications
      .filter(a => a.applicationStatus === 'selected')
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 10)
      .map(a => ({
        _id:            a._id,
        candidateName:  a.applicantId?.fullName  || 'N/A',
        candidateEmail: a.applicantId?.email     || 'N/A',
        jobTitle:       a.jobId?.title       || 'N/A',
        companyName:    a.jobId?.companyName || 'N/A',
        location:       a.jobId?.location    || '—',
        selectedAt:     a.updatedAt,
      }));

    sendResponse(res, 200, true, 'Placement stats retrieved', {
      summary: { totalJobs: jobs.length, totalApplications: total, shortlisted, selected, rejected, placementRate: `${placementRate}`, conversionRate: `${conversionRate}` },
      perJob,
      recentSelected,
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createRecruiterProfile,
  getRecruiterProfile,
  getRecruiterDashboard,
  sendNotification,
  getCandidateListForJob,
  sendCampusNotification,
  getMyCampusNotifications,
  getRecruiterPlacementStats,
};
