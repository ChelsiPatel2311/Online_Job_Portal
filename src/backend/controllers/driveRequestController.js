const DriveRequest   = require('../models/DriveRequest');
const PlacementDrive = require('../models/PlacementDrive');
const Notification   = require('../models/Notification');
const User           = require('../models/User');
const sendEmail      = require('../utils/sendEmail');
const sendResponse   = require('../utils/responseHandler');

// ── Email Templates ───────────────────────────────────────────────────────────

const newRequestEmailTemplate = (coordinatorName, recruiterName, recruiterEmail, companyName, jobTitle, vacancies, proposedDate, venue, salaryPackage, selectionProcess, eligibleBranches, requiredSkills, jobDescription) => `
<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f9ff;margin:0;padding:20px}
  .container{max-width:560px;margin:0 auto;background:white;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);overflow:hidden}
  .header{background:linear-gradient(135deg,#1565c0 0%,#1976d2 100%);padding:28px;text-align:center}
  .header h1{color:white;margin:0;font-size:22px;font-weight:800}
  .header p{color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px}
  .body{padding:28px}
  .info-box{background:#e3f2fd;border-left:4px solid #1565c0;border-radius:8px;padding:16px 18px;margin:16px 0}
  .info-box p{margin:0 0 6px;font-size:13px;color:#333}
  .info-box p:last-child{margin:0}
  .section{margin:16px 0}
  .section-title{font-size:11px;font-weight:800;color:#999;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:8px}
  .tag{display:inline-block;background:#e3f2fd;color:#1565c0;padding:3px 10px;border-radius:8px;font-size:12px;font-weight:600;margin:2px}
  .footer{background:#f8f9ff;padding:14px;text-align:center;color:#999;font-size:12px}
  .recruiter-box{background:#f0f0ff;border-left:4px solid #667eea;border-radius:8px;padding:12px 16px;margin:16px 0}
</style></head><body>
<div class="container">
  <div class="header">
    <h1>New Campus Drive Request</h1>
    <p>Submitted via JobPortal Recruiter Dashboard</p>
  </div>
  <div class="body">
    <p style="color:#333;font-size:15px">Dear <strong>${coordinatorName}</strong>,</p>
    <p style="color:#555;font-size:14px">A new campus placement drive request has been submitted. Please review the details below.</p>

    <div class="info-box">
      <p style="font-weight:800;font-size:16px;color:#1a1a2e;margin-bottom:10px">${companyName}</p>
      <p><strong>Job Title:</strong> ${jobTitle}</p>
      <p><strong>Vacancies:</strong> ${vacancies}</p>
      <p><strong>Proposed Date:</strong> ${new Date(proposedDate).toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
      ${venue ? `<p><strong>Venue:</strong> ${venue}</p>` : ''}
      ${salaryPackage ? `<p><strong>Salary Package:</strong> ${salaryPackage}</p>` : ''}
      ${selectionProcess ? `<p><strong>Selection Process:</strong> ${selectionProcess}</p>` : ''}
    </div>

    ${eligibleBranches && eligibleBranches.length > 0 ? `
    <div class="section">
      <div class="section-title">Eligible Branches</div>
      <div>${eligibleBranches.map(b => `<span class="tag">${b}</span>`).join('')}</div>
    </div>` : ''}

    ${requiredSkills && requiredSkills.length > 0 ? `
    <div class="section">
      <div class="section-title">Required Skills</div>
      <div>${requiredSkills.map(s => `<span class="tag" style="background:#f0f0ff;color:#667eea">${s}</span>`).join('')}</div>
    </div>` : ''}

    ${jobDescription ? `
    <div class="section">
      <div class="section-title">Job Description</div>
      <p style="color:#444;font-size:13px;line-height:1.7;margin:0">${jobDescription}</p>
    </div>` : ''}

    <div class="recruiter-box">
      <div class="section-title">Submitted By</div>
      <p style="margin:0;font-weight:700;color:#1a1a2e;font-size:14px">${recruiterName}</p>
      <p style="margin:4px 0 0;color:#667eea;font-size:13px">${recruiterEmail}</p>
    </div>

    <p style="color:#555;font-size:14px;margin-top:20px">Please log in to your <strong>Coordinator Dashboard → Company Requests</strong> to review and approve or reject this request.</p>
  </div>
  <div class="footer">&copy; ${new Date().getFullYear()} JobPortal — SRIMCA, Uka Tarsadia University</div>
</div></body></html>`;

const reviewEmailTemplate = (recipientName, companyName, jobTitle, status, note) => `
<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f9ff;margin:0;padding:20px}
  .container{max-width:520px;margin:0 auto;background:white;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);overflow:hidden}
  .header{background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:28px;text-align:center}
  .header h1{color:white;margin:0;font-size:20px}
  .body{padding:28px}
  .approved{background:#e8f5e9;border-left:4px solid #28a745;border-radius:8px;padding:14px 18px;margin:16px 0;color:#1b5e20}
  .rejected{background:#ffebee;border-left:4px solid #dc3545;border-radius:8px;padding:14px 18px;margin:16px 0;color:#b71c1c}
  .footer{background:#f8f9ff;padding:14px;text-align:center;color:#999;font-size:12px}
</style></head><body>
<div class="container">
  <div class="header"><h1>Campus Drive Request ${status === 'approved' ? 'Approved' : 'Rejected'}</h1></div>
  <div class="body">
    <p style="color:#333;font-size:15px">Dear <strong>${recipientName}</strong>,</p>
    <p style="color:#555;font-size:14px">Your campus drive request for <strong>${companyName}</strong> — <strong>${jobTitle}</strong> has been:</p>
    <div class="${status}">
      <strong style="font-size:16px;text-transform:uppercase">${status}</strong>
      ${note ? `<p style="margin:8px 0 0;font-size:13px">${note}</p>` : ''}
    </div>
    ${status === 'approved'
      ? '<p style="color:#555;font-size:14px">A placement drive has been created automatically. Students will be notified soon.</p>'
      : '<p style="color:#555;font-size:14px">You may submit a revised request or contact the coordinator for more information.</p>'
    }
    <p style="color:#999;font-size:13px;margin-top:20px">Log in to your Recruiter Dashboard to view details.</p>
  </div>
  <div class="footer">&copy; ${new Date().getFullYear()} JobPortal — SRIMCA, Uka Tarsadia University</div>
</div></body></html>`;

// ── Recruiter: Send drive request ─────────────────────────────────────────────
const createDriveRequest = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const {
      companyName, companyEmail, companyWebsite, industryType,
      jobTitle, jobDescription, numberOfVacancies,
      eligibleBranches, minimumCgpa, requiredSkills,
      proposedDate, venue, selectionProcess, salaryPackage,
      notifyEmail,   // ← specific email entered by recruiter
    } = req.body;

    if (!companyName || !jobTitle || !numberOfVacancies || !proposedDate) {
      return sendResponse(res, 400, false, 'companyName, jobTitle, numberOfVacancies and proposedDate are required');
    }

    const request = await DriveRequest.create({
      recruiterId, companyName, companyEmail, companyWebsite, industryType,
      jobTitle, jobDescription,
      numberOfVacancies: parseInt(numberOfVacancies),
      eligibleBranches:  eligibleBranches || [],
      minimumCgpa:       parseFloat(minimumCgpa) || 0,
      requiredSkills:    requiredSkills || [],
      proposedDate, venue, selectionProcess, salaryPackage,
      status: 'pending',
    });

    const recruiter = await User.findById(recruiterId).select('fullName email');
    const recruiterName  = recruiter?.fullName || 'Recruiter';
    const recruiterEmail = recruiter?.email    || '';

    // Build email HTML with full details
    const emailHtml = newRequestEmailTemplate(
      'Coordinator',
      recruiterName,
      recruiterEmail,
      companyName,
      jobTitle,
      numberOfVacancies,
      proposedDate,
      venue,
      salaryPackage,
      selectionProcess,
      eligibleBranches || [],
      requiredSkills   || [],
      jobDescription
    );

    const emailSubject = `New Campus Drive Request — ${companyName} (${jobTitle})`;

    // Collect all email targets
    const emailTargets = new Set();

    // 1. All registered active coordinators
    const coordinators = await User.find({ role: 'coordinator', isActive: true }).select('fullName email _id');
    coordinators.forEach(c => emailTargets.add(c.email));

    // 2. Specific email entered by recruiter (if valid)
    if (notifyEmail && notifyEmail.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notifyEmail.trim())) {
      emailTargets.add(notifyEmail.trim().toLowerCase());
    }

    // Send in-app notifications to coordinators + emails to all targets
    await Promise.allSettled([
      // In-app notifications for registered coordinators
      ...coordinators.map(coord =>
        Notification.create({
          userId:  coord._id,
          title:   'New Campus Drive Request',
          message: `${companyName} — ${jobTitle} (${numberOfVacancies} vacancies) from ${recruiterName}`,
          type:    'announcement',
          sentBy:  recruiterId,
          sentByName: recruiterName,
          isCampusNotification: true,
        })
      ),
      // Emails to all targets (coordinators + specific email)
      ...[...emailTargets].map(email =>
        sendEmail(email, emailSubject, emailHtml)
      ),
    ]);

    // Notify recruiter that request was submitted
    await Notification.create({
      userId:  recruiterId,
      title:   'Drive Request Submitted',
      message: `Your campus drive request for ${companyName} — ${jobTitle} has been submitted and is pending coordinator review.${notifyEmail ? ` Notification also sent to ${notifyEmail}.` : ''}`,
      type:    'announcement',
    });

    console.log(`Drive request: ${companyName} — ${jobTitle} by ${recruiterEmail}. Emails sent to: ${[...emailTargets].join(', ')}`);

    sendResponse(res, 201, true, 'Drive request sent successfully', {
      ...request.toObject(),
      emailsSentTo: [...emailTargets],
    });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// ── Recruiter: Get own requests ───────────────────────────────────────────────
const getMyRequests = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const requests    = await DriveRequest.find({ recruiterId }).sort({ createdAt: -1 });
    sendResponse(res, 200, true, 'Requests retrieved', requests);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
};

// ── Coordinator: Get all requests ─────────────────────────────────────────────
const getAllRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter     = status ? { status } : {};
    const requests   = await DriveRequest.find(filter)
      .populate('recruiterId', 'fullName email')
      .sort({ createdAt: -1 });
    sendResponse(res, 200, true, 'Requests retrieved', requests);
  } catch (error) {
    sendResponse(res, 500, false, error.message);
  }
};

// ── Coordinator: Approve or Reject ────────────────────────────────────────────
const reviewRequest = async (req, res) => {
  try {
    const coordinatorId               = req.user.userId;
    const { requestId }               = req.params;
    const { status, coordinatorNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return sendResponse(res, 400, false, 'Status must be approved or rejected');
    }

    const request = await DriveRequest.findById(requestId)
      .populate('recruiterId', 'fullName email');

    if (!request)                     return sendResponse(res, 404, false, 'Request not found');
    if (request.status !== 'pending') return sendResponse(res, 400, false, 'Request has already been reviewed');

    request.status          = status;
    request.coordinatorNote = coordinatorNote || '';
    request.reviewedBy      = coordinatorId;
    request.reviewedAt      = new Date();

    let placementDrive = null;

    if (status === 'approved') {
      placementDrive = await PlacementDrive.create({
        coordinatorId,
        companyName:         request.companyName,
        driveDate:           request.proposedDate,
        venue:               request.venue || 'TBD',
        eligibleBranches:    request.eligibleBranches,
        minimumCriteria: {
          cgpa:   request.minimumCgpa,
          skills: request.requiredSkills,
        },
        numberOfVacancies:   request.numberOfVacancies,
        applicationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        selectionProcess:    request.selectionProcess || '',
        status:              'upcoming',
      });
      request.placementDriveId = placementDrive._id;
    }

    await request.save();

    const recruiterEmail = request.recruiterId?.email;
    const recruiterName  = request.recruiterId?.fullName || 'Recruiter';
    const recruiterId    = request.recruiterId?._id;

    if (recruiterId) {
      await Notification.create({
        userId:  recruiterId,
        title:   `Drive Request ${status === 'approved' ? 'Approved' : 'Rejected'}`,
        message: status === 'approved'
          ? `Your campus drive request for ${request.companyName} — ${request.jobTitle} has been APPROVED! A placement drive has been created.`
          : `Your campus drive request for ${request.companyName} — ${request.jobTitle} has been REJECTED. ${coordinatorNote || 'Please contact the coordinator for details.'}`,
        type: 'announcement',
      });
    }

    if (recruiterEmail) {
      try {
        await sendEmail(
          recruiterEmail,
          `Campus Drive Request ${status === 'approved' ? 'Approved' : 'Rejected'} — ${request.companyName}`,
          reviewEmailTemplate(recruiterName, request.companyName, request.jobTitle, status, coordinatorNote)
        );
        console.log(`Review email sent to: ${recruiterEmail} — ${status}`);
      } catch (emailErr) {
        console.error('Review email failed:', emailErr.message);
      }
    }

    sendResponse(res, 200, true, `Request ${status} successfully`, { request, placementDrive });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createDriveRequest,
  getMyRequests,
  getAllRequests,
  reviewRequest,
};
