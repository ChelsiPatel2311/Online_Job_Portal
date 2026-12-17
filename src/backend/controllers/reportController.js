const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const PlacementDrive = require('../models/PlacementDrive');
const sendResponse = require('../utils/responseHandler');
const { streamReportPdf, fmtDate } = require('../utils/pdfReport');

/* ── Shared data builders (used by the JSON endpoints AND the PDF export) ──── */

const dateQuery = (startDate, endDate) => {
  const query = {};
  if (startDate && endDate) {
    query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
  }
  return query;
};

const buildApplicationReport = async ({ startDate, endDate }) => {
  const applications = await Application.find(dateQuery(startDate, endDate))
    .populate('jobId', 'title companyName')
    .populate('applicantId', 'fullName email');

  return {
    totalApplications: applications.length,
    applicationsByStatus: {
      applied: applications.filter((a) => a.applicationStatus === 'applied').length,
      shortlisted: applications.filter((a) => a.applicationStatus === 'shortlisted').length,
      rejected: applications.filter((a) => a.applicationStatus === 'rejected').length,
      selected: applications.filter((a) => a.applicationStatus === 'selected').length,
    },
    applications,
  };
};

const buildJobReport = async () => {
  const jobs = await Job.find().populate('recruiterId', 'fullName email');
  return {
    totalJobs: jobs.length,
    activeJobs: jobs.filter((j) => j.jobStatus === 'active').length,
    expiredJobs: jobs.filter((j) => j.jobStatus === 'expired').length,
    totalVacancies: jobs.reduce((sum, j) => sum + (j.numberOfVacancies || 0), 0),
    jobs,
  };
};

const buildUserReport = async () => {
  const users = await User.find();
  return {
    totalUsers: users.length,
    usersByRole: {
      student: users.filter((u) => u.role === 'student').length,
      jobseeker: users.filter((u) => u.role === 'jobseeker').length,
      recruiter: users.filter((u) => u.role === 'recruiter').length,
      coordinator: users.filter((u) => u.role === 'coordinator').length,
      admin: users.filter((u) => u.role === 'admin').length,
    },
    verifiedUsers: users.filter((u) => u.isVerified).length,
    activeUsers: users.filter((u) => u.isActive).length,
  };
};

const buildPlacementReport = async ({ startDate, endDate }) => {
  const filter = dateQuery(startDate, endDate);

  // ── Applications pipeline ────────────────────────────────────────────────
  const applications = await Application.find(filter)
    .populate('jobId', 'title companyName location employmentType')
    .populate('applicantId', 'fullName email');

  const total       = applications.length;
  const applied     = applications.filter((a) => a.applicationStatus === 'applied').length;
  const shortlisted = applications.filter((a) => a.applicationStatus === 'shortlisted').length;
  const selected    = applications.filter((a) => a.applicationStatus === 'selected').length;
  const rejected    = applications.filter((a) => a.applicationStatus === 'rejected').length;

  const placementRate  = total > 0 ? ((selected / total) * 100).toFixed(1) : '0.0';
  const conversionRate = shortlisted > 0 ? ((selected / shortlisted) * 100).toFixed(1) : '0.0';

  // ── Per-company breakdown ─────────────────────────────────────────────────
  const companyMap = {};
  applications.forEach((a) => {
    const company = a.jobId?.companyName || 'Unknown';
    if (!companyMap[company]) {
      companyMap[company] = { company, total: 0, shortlisted: 0, selected: 0, rejected: 0 };
    }
    companyMap[company].total += 1;
    if (a.applicationStatus === 'shortlisted') companyMap[company].shortlisted += 1;
    if (a.applicationStatus === 'selected') companyMap[company].selected += 1;
    if (a.applicationStatus === 'rejected') companyMap[company].rejected += 1;
  });
  const companyBreakdown = Object.values(companyMap).sort((a, b) => b.selected - a.selected);

  // ── Monthly trend ─────────────────────────────────────────────────────────
  const monthlyMap = {};
  applications.forEach((a) => {
    const d = new Date(a.appliedDate || a.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!monthlyMap[key]) monthlyMap[key] = { month: key, applied: 0, selected: 0 };
    monthlyMap[key].applied += 1;
    if (a.applicationStatus === 'selected') monthlyMap[key].selected += 1;
  });
  const monthlyTrend = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);

  // ── Placement drives ──────────────────────────────────────────────────────
  const drives = await PlacementDrive.find(startDate && endDate ? filter : {})
    .populate('coordinatorId', 'fullName email');

  const totalDrives     = drives.length;
  const upcomingDrives  = drives.filter((d) => d.status === 'upcoming').length;
  const ongoingDrives   = drives.filter((d) => d.status === 'ongoing').length;
  const completedDrives = drives.filter((d) => d.status === 'completed').length;
  const totalVacancies  = drives.reduce((s, d) => s + (d.numberOfVacancies || 0), 0);

  const driveBreakdown = drives.map((d) => ({
    _id:               d._id,
    companyName:       d.companyName,
    driveDate:         d.driveDate,
    status:            d.status,
    numberOfVacancies: d.numberOfVacancies,
    eligibleBranches:  d.eligibleBranches || [],
    venue:             d.venue,
    coordinator:       d.coordinatorId?.fullName || 'N/A',
  }));

  const selectedCandidates = applications
    .filter((a) => a.applicationStatus === 'selected')
    .map((a) => ({
      _id:            a._id,
      candidateName:  a.applicantId?.fullName || 'N/A',
      candidateEmail: a.applicantId?.email || 'N/A',
      jobTitle:       a.jobId?.title || 'N/A',
      companyName:    a.jobId?.companyName || 'N/A',
      location:       a.jobId?.location || 'N/A',
      selectedAt:     a.updatedAt,
    }));

  return {
    summary: {
      totalApplications: total,
      applied,
      shortlisted,
      selected,
      rejected,
      placementRate:  `${placementRate}%`,
      conversionRate: `${conversionRate}%`,
    },
    drives: {
      totalDrives,
      upcomingDrives,
      ongoingDrives,
      completedDrives,
      totalVacancies,
    },
    companyBreakdown,
    monthlyTrend,
    driveBreakdown,
    selectedCandidates,
  };
};

/* ── JSON endpoints (unchanged response shapes) ────────────────────────────── */

const generateApplicationReport = async (req, res) => {
  try {
    const report = await buildApplicationReport(req.query);
    sendResponse(res, 200, true, 'Application report generated successfully', report);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

const generateJobReport = async (req, res) => {
  try {
    const report = await buildJobReport();
    sendResponse(res, 200, true, 'Job report generated successfully', report);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

const generateUserReport = async (req, res) => {
  try {
    const report = await buildUserReport();
    sendResponse(res, 200, true, 'User report generated successfully', report);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

const generatePlacementReport = async (req, res) => {
  try {
    const report = await buildPlacementReport(req.query);
    sendResponse(res, 200, true, 'Placement report generated successfully', report);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

/* ── PDF download — well-structured, print-ready report ───────────────────── */

const periodMeta = ({ startDate, endDate }) => {
  const meta = [];
  if (startDate && endDate) meta.push(`Reporting period: ${fmtDate(startDate)} — ${fmtDate(endDate)}`);
  else meta.push('Reporting period: all records to date');
  return meta;
};

const downloadReportPdf = async (req, res) => {
  try {
    const type = String(req.query.type || 'placement').toLowerCase();
    const today = new Date().toISOString().slice(0, 10);

    if (type === 'placement') {
      const d = await buildPlacementReport(req.query);
      streamReportPdf(res, {
        title: 'Placement Monitor Report',
        subtitle: 'Application pipeline, hiring outcomes and campus placement drives',
        filename: `placement-report-${today}.pdf`,
        meta: periodMeta(req.query),
        sections: [
          {
            stats: [
              { label: 'Total Applications', value: d.summary.totalApplications },
              { label: 'Shortlisted',        value: d.summary.shortlisted },
              { label: 'Selected',           value: d.summary.selected },
              { label: 'Placement Rate',     value: d.summary.placementRate },
              { label: 'Conversion Rate',    value: d.summary.conversionRate },
              { label: 'Placement Drives',   value: d.drives.totalDrives },
              { label: 'Drive Vacancies',    value: d.drives.totalVacancies },
              { label: 'Completed Drives',   value: d.drives.completedDrives },
            ],
          },
          {
            heading: 'Application Pipeline',
            table: {
              columns: [
                { header: 'Stage',       key: 'stage',  width: 300 },
                { header: 'Applications', key: 'count', width: 175, align: 'right' },
              ],
              rows: [
                { stage: 'Applied',     count: d.summary.applied },
                { stage: 'Shortlisted', count: d.summary.shortlisted },
                { stage: 'Selected',    count: d.summary.selected },
                { stage: 'Rejected',    count: d.summary.rejected },
                { stage: 'Total',       count: d.summary.totalApplications },
              ],
            },
          },
          {
            heading: 'Company-wise Hiring',
            table: {
              columns: [
                { header: 'Company',     key: 'company',     width: 185 },
                { header: 'Applications', key: 'total',      width: 90,  align: 'right' },
                { header: 'Shortlisted', key: 'shortlisted', width: 90,  align: 'right' },
                { header: 'Selected',    key: 'selected',    width: 70,  align: 'right' },
                { header: 'Rejected',    key: 'rejected',    width: 70,  align: 'right' },
              ],
              rows: d.companyBreakdown,
            },
          },
          {
            heading: 'Monthly Trend',
            table: {
              columns: [
                { header: 'Month',       key: 'month',    width: 175 },
                { header: 'Applications', key: 'applied', width: 150, align: 'right' },
                { header: 'Selected',    key: 'selected', width: 150, align: 'right' },
              ],
              rows: d.monthlyTrend,
            },
          },
          {
            heading: 'Placement Drives',
            table: {
              columns: [
                { header: 'Company',     key: 'companyName',       width: 150 },
                { header: 'Date',        key: 'driveDate',         width: 75 },
                { header: 'Status',      key: 'status',            width: 65 },
                { header: 'Vacancies',   key: 'numberOfVacancies', width: 60, align: 'right' },
                { header: 'Coordinator', key: 'coordinator',       width: 125 },
              ],
              rows: d.driveBreakdown.map((row) => ({ ...row, driveDate: fmtDate(row.driveDate) })),
            },
          },
          {
            heading: 'Selected Candidates',
            table: {
              columns: [
                { header: 'Candidate', key: 'candidateName', width: 130 },
                { header: 'Email',     key: 'candidateEmail', width: 150 },
                { header: 'Job',       key: 'jobTitle',      width: 130 },
                { header: 'Company',   key: 'companyName',   width: 105 },
              ],
              rows: d.selectedCandidates,
            },
          },
        ],
      });
      return;
    }

    if (type === 'applications') {
      const d = await buildApplicationReport(req.query);
      streamReportPdf(res, {
        title: 'Applications Report',
        subtitle: 'Every application with candidate, job and current status',
        filename: `applications-report-${today}.pdf`,
        meta: periodMeta(req.query),
        sections: [
          {
            stats: [
              { label: 'Total Applications', value: d.totalApplications },
              { label: 'Applied',            value: d.applicationsByStatus.applied },
              { label: 'Shortlisted',        value: d.applicationsByStatus.shortlisted },
              { label: 'Selected',           value: d.applicationsByStatus.selected },
              { label: 'Rejected',           value: d.applicationsByStatus.rejected },
            ],
          },
          {
            heading: 'Applications',
            table: {
              columns: [
                { header: 'Candidate', key: 'candidate', width: 130 },
                { header: 'Email',     key: 'email',     width: 150 },
                { header: 'Job',       key: 'job',       width: 140 },
                { header: 'Company',   key: 'company',   width: 110 },
                { header: 'Status',    key: 'status',    width: 65 },
              ],
              rows: d.applications.map((a) => ({
                candidate: a.applicantId?.fullName || 'N/A',
                email:     a.applicantId?.email || 'N/A',
                job:       a.jobId?.title || 'N/A',
                company:   a.jobId?.companyName || 'N/A',
                status:    a.applicationStatus,
              })),
            },
          },
        ],
      });
      return;
    }

    if (type === 'jobs') {
      const d = await buildJobReport();
      streamReportPdf(res, {
        title: 'Jobs Report',
        subtitle: 'Posted positions, status and vacancy overview',
        filename: `jobs-report-${today}.pdf`,
        meta: ['Reporting period: all records to date'],
        sections: [
          {
            stats: [
              { label: 'Total Jobs',      value: d.totalJobs },
              { label: 'Active Jobs',     value: d.activeJobs },
              { label: 'Expired Jobs',    value: d.expiredJobs },
              { label: 'Total Vacancies', value: d.totalVacancies },
            ],
          },
          {
            heading: 'Job Postings',
            table: {
              columns: [
                { header: 'Title',     key: 'title',       width: 140 },
                { header: 'Company',   key: 'company',     width: 110 },
                { header: 'Location',  key: 'location',    width: 90 },
                { header: 'Type',      key: 'type',        width: 65 },
                { header: 'Vacancies', key: 'vacancies',   width: 55, align: 'right' },
                { header: 'Deadline',  key: 'deadline',    width: 70 },
                { header: 'Status',    key: 'status',      width: 55 },
              ],
              rows: d.jobs.map((j) => ({
                title:     j.title,
                company:   j.companyName || 'N/A',
                location:  j.location || 'N/A',
                type:      j.employmentType || 'N/A',
                vacancies: j.numberOfVacancies ?? 0,
                deadline:  fmtDate(j.applicationDeadline),
                status:    j.jobStatus,
              })),
            },
          },
        ],
      });
      return;
    }

    if (type === 'users') {
      const d = await buildUserReport();
      const roles = Object.entries(d.usersByRole);
      streamReportPdf(res, {
        title: 'Users Report',
        subtitle: 'Registered accounts by role and verification status',
        filename: `users-report-${today}.pdf`,
        meta: ['Reporting period: all records to date'],
        sections: [
          {
            stats: [
              { label: 'Total Users',    value: d.totalUsers },
              { label: 'Verified Users', value: d.verifiedUsers },
              { label: 'Active Users',   value: d.activeUsers },
            ],
          },
          {
            heading: 'Users by Role',
            table: {
              columns: [
                { header: 'Role',  key: 'role',  width: 300 },
                { header: 'Count', key: 'count', width: 175, align: 'right' },
              ],
              rows: roles.map(([role, count]) => ({
                role: role.charAt(0).toUpperCase() + role.slice(1),
                count,
              })),
            },
          },
        ],
      });
      return;
    }

    return sendResponse(res, 400, false, 'Unknown report type. Use placement, applications, jobs or users.');
  } catch (error) {
    console.error('downloadReportPdf:', error);
    if (res.headersSent) return res.end();
    return sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  generateApplicationReport,
  generateJobReport,
  generateUserReport,
  generatePlacementReport,
  downloadReportPdf,
};
