const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const sendResponse = require('../utils/responseHandler');

// ── Email template for application status update ──────────────────────────────
// ── Rich email template for application status ──────────────────────────────
const statusEmailTemplate = (candidateName, jobTitle, companyName, status, extraInfo = {}) => {
  const { interviewDate, interviewTime, interviewVenue, interviewMode, recruiterName } = extraInfo;

  const configs = {
    shortlisted: {
      headerBg:   'linear-gradient(135deg, #ff8f00 0%, #e65100 100%)',
      headerIcon: '🌟',
      heading:    'Congratulations! You Have Been Shortlisted',
      subHeading: `Great news, ${candidateName}! You have cleared the first round.`,
      statusBg:   '#fff3e0',
      statusColor:'#e65100',
      statusBorder:'#ffcc02',
      bodyMsg:    `We are pleased to inform you that your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been <strong style="color:#e65100">SHORTLISTED</strong>.<br><br>This means you have been selected to move to the next stage of the recruitment process. Please stay alert for further communication from our team regarding interview details.`,
      nextSteps:  ['Keep your phone and email active for further updates', 'Prepare for the next round', 'Review the job description again', 'Be ready with your documents'],
      ctaColor:   '#e65100',
    },
    selected: {
      headerBg:   'linear-gradient(135deg, #28a745 0%, #1b5e20 100%)',
      headerIcon: '🎉',
      heading:    'Congratulations! You Have Been Selected!',
      subHeading: `Outstanding, ${candidateName}! You got the job!`,
      statusBg:   '#e8f5e9',
      statusColor:'#1b5e20',
      statusBorder:'#a5d6a7',
      bodyMsg:    `We are thrilled to inform you that your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been <strong style="color:#1b5e20">SELECTED</strong>!<br><br>The recruiter will contact you shortly with the offer letter and onboarding details. Congratulations on this achievement!`,
      nextSteps:  ['Check your email for the offer letter', 'Complete your document verification', 'Confirm your joining date with the recruiter', 'Prepare for onboarding'],
      ctaColor:   '#28a745',
    },
    rejected: {
      headerBg:   'linear-gradient(135deg, #757575 0%, #424242 100%)',
      headerIcon: '📋',
      heading:    'Application Status Update',
      subHeading: `Thank you for your interest, ${candidateName}.`,
      statusBg:   '#f5f5f5',
      statusColor:'#555',
      statusBorder:'#e0e0e0',
      bodyMsg:    `Thank you for applying for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. After careful consideration, we regret to inform you that we are moving forward with other candidates at this time.<br><br>We appreciate your interest and encourage you to apply for future opportunities.`,
      nextSteps:  ['Keep applying to other positions', 'Update your resume and skills', 'Check new job listings on JobPortal', 'Build your profile for better visibility'],
      ctaColor:   '#667eea',
    },
  };

  const c = configs[status] || configs.rejected;

  const interviewBlock = (status === 'shortlisted' || status === 'selected') && interviewDate ? `
    <div style="background:#f0f0ff;border:2px solid #667eea;border-radius:12px;padding:20px 24px;margin:20px 0">
      <div style="font-weight:800;color:#1a1a2e;font-size:15px;margin-bottom:14px;padding-bottom:8px;border-bottom:1px solid #e8eaf0">
        📅 Interview / Next Round Details
      </div>
      <table style="width:100%;border-collapse:collapse">
        <tr><td style="padding:6px 0;color:#666;font-size:13px;width:120px">Date</td><td style="padding:6px 0;font-weight:700;color:#1a1a2e;font-size:14px">${new Date(interviewDate).toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</td></tr>
        ${interviewTime ? `<tr><td style="padding:6px 0;color:#666;font-size:13px">Time</td><td style="padding:6px 0;font-weight:700;color:#1a1a2e;font-size:14px">${interviewTime}</td></tr>` : ''}
        ${interviewMode ? `<tr><td style="padding:6px 0;color:#666;font-size:13px">Mode</td><td style="padding:6px 0;font-weight:700;color:#1a1a2e;font-size:14px;text-transform:capitalize">${interviewMode}</td></tr>` : ''}
        ${interviewVenue ? `<tr><td style="padding:6px 0;color:#666;font-size:13px">${interviewMode === 'online' ? 'Link' : 'Venue'}</td><td style="padding:6px 0;font-weight:700;color:#667eea;font-size:14px;word-break:break-all">${interviewVenue}</td></tr>` : ''}
        ${recruiterName ? `<tr><td style="padding:6px 0;color:#666;font-size:13px">Contact</td><td style="padding:6px 0;font-weight:700;color:#1a1a2e;font-size:14px">${recruiterName}</td></tr>` : ''}
      </table>
    </div>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${c.heading}</title>
  <style>
    body{margin:0;padding:0;background:#f0f4ff;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif}
    .wrapper{max-width:560px;margin:30px auto;padding:0 16px}
    .card{background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(102,126,234,0.12)}
    .header{background:${c.headerBg};padding:36px 28px;text-align:center}
    .footer{background:#f8f9ff;padding:18px;text-align:center;color:#aaa;font-size:12px;border-top:1px solid #eee}
    .brand{color:#667eea;font-weight:700}
    .next-step{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f0;font-size:13px;color:#444}
    .check{color:${c.ctaColor};font-weight:700;font-size:16px;flex-shrink:0}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div style="font-size:52px;margin-bottom:12px">${c.headerIcon}</div>
        <div style="color:white;font-size:22px;font-weight:800;margin-bottom:6px">${c.heading}</div>
        <div style="color:rgba(255,255,255,0.9);font-size:14px">${c.subHeading}</div>
      </div>

      <div style="padding:32px">
        <!-- Candidate name banner -->
        <div style="background:${c.statusBg};border:2px solid ${c.statusBorder};border-radius:12px;padding:16px 20px;margin-bottom:24px;text-align:center">
          <div style="color:#999;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px">Applicant</div>
          <div style="color:${c.statusColor};font-size:22px;font-weight:900">${candidateName}</div>
          <div style="color:#666;font-size:13px;margin-top:4px">${jobTitle} &bull; ${companyName}</div>
        </div>

        <!-- Message -->
        <div style="color:#444;font-size:14px;line-height:1.8;margin-bottom:20px">${c.bodyMsg}</div>

        <!-- Interview details (if provided) -->
        ${interviewBlock}

        <!-- Next steps -->
        <div style="background:#f8f9ff;border-radius:10px;padding:18px 20px;margin-bottom:24px">
          <div style="font-weight:700;color:#1a1a2e;font-size:14px;margin-bottom:12px">What to do next:</div>
          ${c.nextSteps.map(s => `<div class="next-step"><span class="check">✓</span><span>${s}</span></div>`).join('')}
        </div>

        <!-- CTA -->
        <div style="text-align:center">
          <a href="http://localhost:3000/jobseeker-dashboard" style="display:inline-block;background:${c.ctaColor};color:white;text-decoration:none;padding:13px 32px;border-radius:10px;font-weight:700;font-size:14px">
            View in Dashboard →
          </a>
        </div>

        <div style="color:#999;font-size:12px;text-align:center;margin-top:20px">
          Log in to your JobPortal account to view full application details.
        </div>
      </div>

      <div class="footer">
        &copy; ${new Date().getFullYear()} <span class="brand">JobPortal</span> &mdash; SRIMCA, Uka Tarsadia University<br>
        This is an automated notification. Please do not reply to this email.
      </div>
    </div>
  </div>
</body>
</html>`;
};
// Create Application
const createApplication = async (req, res) => {
  try {
    const applicantId = req.user.userId;
    const { jobId } = req.body;

    // resumeUrl: use uploaded file path, or the URL string from body
    let resumeUrl = req.body.resumeUrl || '';
    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
    }

    // If still no resumeUrl, try fetching from the applicant's profile
    if (!resumeUrl) {
      const JobseekerProfile = require('../models/JobseekerProfile');
      const StudentProfile   = require('../models/StudentProfile');
      const profile =
        (await JobseekerProfile.findOne({ userId: applicantId }).select('resumeUrl')) ||
        (await StudentProfile.findOne({ userId: applicantId }).select('resumeUrl'));
      if (profile?.resumeUrl) resumeUrl = profile.resumeUrl;
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return sendResponse(res, 404, false, 'Job not found');
    }

    const existingApplication = await Application.findOne({ jobId, applicantId });
    if (existingApplication) {
      return sendResponse(res, 400, false, 'You have already applied for this job');
    }

    const application = new Application({
      jobId,
      applicantId,
      resumeUrl,
    });

    await application.save();

    // Create notification for recruiter
    const notification = new Notification({
      userId: job.recruiterId,
      title: 'New Application',
      message: `You have received a new application for ${job.title}`,
      type: 'application',
    });

    await notification.save();

    sendResponse(res, 201, true, 'Application submitted successfully', application);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Applications
const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('jobId')
      .populate('applicantId', 'fullName email')
      .sort({ createdAt: -1 });

    sendResponse(res, 200, true, 'Applications retrieved successfully', applications);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Application by ID
const getApplicationById = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId)
      .populate('jobId')
      .populate('applicantId', 'fullName email');

    if (!application) {
      return sendResponse(res, 404, false, 'Application not found');
    }

    sendResponse(res, 200, true, 'Application retrieved successfully', application);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Update Application Status
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { applicationStatus, recruiterNote } = req.body;

    const application = await Application.findById(applicationId)
      .populate('jobId')
      .populate('applicantId', 'fullName email');

    if (!application) {
      return sendResponse(res, 404, false, 'Application not found');
    }

    // Guard: don't re-record if status hasn't changed
    const prevStatus = application.applicationStatus;
    application.applicationStatus = applicationStatus;
    if (recruiterNote !== undefined) application.recruiterNote = recruiterNote;

    // Append to status history audit trail
    application.statusHistory.push({
      status:    applicationStatus,
      note:      recruiterNote || `Status changed from ${prevStatus} to ${applicationStatus}`,
      changedAt: new Date(),
    });

    await application.save();

    // In-app notification
    await Notification.create({
      userId:  application.applicantId._id,
      title:   'Application Status Updated',
      message: `Your application for "${application.jobId?.title}" has been updated to: ${applicationStatus}`,
      type:    'application',
    });

    // Email notification to candidate
    try {
      if (application.applicantId?.email) {
        const html = statusEmailTemplate(
          application.applicantId.fullName || 'Candidate',
          application.jobId?.title        || 'Job',
          application.jobId?.companyName  || 'Company',
          applicationStatus
        );
        await sendEmail(
          application.applicantId.email,
          `Application ${applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1)} — ${application.jobId?.title || 'Job'}`,
          html
        );
      }
    } catch (emailErr) {
      console.error('Status email failed:', emailErr.message);
    }

    sendResponse(res, 200, true, 'Application status updated successfully', application);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Applicant Applications
const getApplicantApplications = async (req, res) => {
  try {
    const applicantId = req.user.userId;

    const applications = await Application.find({ applicantId })
      .populate('jobId')
      .sort({ appliedDate: -1 });

    sendResponse(res, 200, true, 'Applications retrieved successfully', applications);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Job Applications (For Recruiter)
const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    const applications = await Application.find({ jobId })
      .populate('applicantId', 'fullName email')
      .sort({ appliedDate: -1 });

    sendResponse(res, 200, true, 'Applications retrieved successfully', applications);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Delete Application
const deleteApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId);

    if (!application) {
      return sendResponse(res, 404, false, 'Application not found');
    }

    if (application.applicantId.toString() !== req.user.userId) {
      return sendResponse(res, 403, false, 'Not authorized to delete this application');
    }

    await Application.findByIdAndDelete(applicationId);

    sendResponse(res, 200, true, 'Application deleted successfully');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createApplication,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  getApplicantApplications,
  getJobApplications,
  deleteApplication,
};
