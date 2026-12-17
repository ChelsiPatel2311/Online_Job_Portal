const Job = require('../models/Job');
const Application = require('../models/Application');
const RecruiterProfile = require('../models/RecruiterProfile');
const sendResponse = require('../utils/responseHandler');

// Create Job
const createJob = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const {
      title,
      description,
      requiredSkills,
      experienceRequired,
      qualificationRequired,
      salaryRange,
      location,
      employmentType,
      numberOfVacancies,
      applicationDeadline,
      category,
      companyName: bodyCompanyName,
    } = req.body;

    // Auto-fetch companyName from recruiter profile if not provided
    let companyName = bodyCompanyName;
    if (!companyName) {
      const recruiterProfile = await RecruiterProfile.findOne({ userId: recruiterId });
      companyName = recruiterProfile?.companyName || 'Unknown Company';
    }

    const job = new Job({
      recruiterId,
      title,
      description,
      requiredSkills: requiredSkills || [],
      experienceRequired,
      qualificationRequired,
      salaryRange,
      location,
      employmentType,
      numberOfVacancies: parseInt(numberOfVacancies),
      applicationDeadline,
      jobStatus: 'active',
      category,
      companyName,
    });

    await job.save();

    // Increment totalJobsPosted on recruiter profile
    await RecruiterProfile.findOneAndUpdate(
      { userId: recruiterId },
      { $inc: { totalJobsPosted: 1 } }
    );

    sendResponse(res, 201, true, 'Job posted successfully', job);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get All Jobs
const getAllJobs = async (req, res) => {
  try {
    const { status = 'active', page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;
    const query = status ? { jobStatus: status } : {};

    const jobs = await Job.find(query)
      .populate('recruiterId', 'fullName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Job.countDocuments(query);

    sendResponse(res, 200, true, 'Jobs retrieved successfully', {
      jobs,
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

// Get Job by ID
const getJobById = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId).populate('recruiterId', 'fullName email');

    if (!job) {
      return sendResponse(res, 404, false, 'Job not found');
    }

    sendResponse(res, 200, true, 'Job retrieved successfully', job);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Update Job
const updateJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const recruiterId = req.user.userId;

    const job = await Job.findById(jobId);

    if (!job) {
      return sendResponse(res, 404, false, 'Job not found');
    }

    if (job.recruiterId.toString() !== recruiterId) {
      return sendResponse(res, 403, false, 'Not authorized to update this job');
    }

    Object.assign(job, req.body);
    await job.save();

    sendResponse(res, 200, true, 'Job updated successfully', job);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Delete Job
const deleteJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const recruiterId = req.user.userId;

    const job = await Job.findById(jobId);

    if (!job) {
      return sendResponse(res, 404, false, 'Job not found');
    }

    if (job.recruiterId.toString() !== recruiterId) {
      return sendResponse(res, 403, false, 'Not authorized to delete this job');
    }

    await Job.findByIdAndDelete(jobId);

    sendResponse(res, 200, true, 'Job deleted successfully');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Get Jobs by Recruiter
const getRecruiterJobs = async (req, res) => {
  try {
    const recruiterId = req.user.userId;

    const jobs = await Job.find({ recruiterId }).sort({ createdAt: -1 }).lean();

    // Enrich with application counts so the dashboard can show vacancy fill
    // ("3 of 5 filled") and whether an expired job still needs renewal.
    if (jobs.length) {
      const counts = await Application.aggregate([
        { $match: { jobId: { $in: jobs.map((j) => j._id) } } },
        { $group: { _id: { jobId: '$jobId', status: '$applicationStatus' }, count: { $sum: 1 } } },
      ]);

      const byJob = new Map();
      for (const row of counts) {
        const key = String(row._id.jobId);
        if (!byJob.has(key)) byJob.set(key, { total: 0, filled: 0 });
        const agg = byJob.get(key);
        agg.total += row.count;
        if (row._id.status === 'selected') agg.filled += row.count;
      }

      const now = Date.now();
      for (const job of jobs) {
        const agg = byJob.get(String(job._id)) || { total: 0, filled: 0 };
        job.applicationsCount = agg.total;
        job.filledCount = agg.filled;
        // Needs renewal: deadline passed (or monitor marked it expired) AND
        // the vacancy is not fully completed yet.
        const deadlineOver = new Date(job.applicationDeadline).getTime() < now;
        job.needsRenewal =
          agg.filled < (job.numberOfVacancies || 1) &&
          (job.jobStatus === 'expired' || (job.jobStatus === 'active' && deadlineOver));
      }
    }

    sendResponse(res, 200, true, 'Jobs retrieved successfully', jobs);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, false, error.message);
  }
};

// Renew an expired job — recruiter sets a NEW application deadline so
// candidates can apply again. Used by the expiry-reminder email flow: when a
// deadline passes without the vacancy being filled the monitor emails the
// recruiter, who renews here. If the new date also passes unfilled, the
// monitor notifies again and the job can be renewed again.
const renewJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const recruiterId = req.user.userId;
    const { applicationDeadline } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return sendResponse(res, 404, false, 'Job not found');

    if (job.recruiterId.toString() !== recruiterId) {
      return sendResponse(res, 403, false, 'Not authorized to renew this job');
    }

    const newDeadline = new Date(applicationDeadline);
    if (!applicationDeadline || Number.isNaN(newDeadline.getTime())) {
      return sendResponse(res, 400, false, 'A valid new application deadline is required');
    }
    if (newDeadline.getTime() <= Date.now()) {
      return sendResponse(res, 400, false, 'The new application deadline must be in the future');
    }

    // Only jobs whose vacancy is NOT fully completed need renewal.
    const [agg] = await Application.aggregate([
      { $match: { jobId: job._id, applicationStatus: 'selected' } },
      { $group: { _id: null, filled: { $sum: 1 } } },
    ]);
    const filled = agg?.filled || 0;
    if (filled >= (job.numberOfVacancies || 1)) {
      return sendResponse(
        res,
        400,
        false,
        `All ${job.numberOfVacancies} vacancies are already filled — no need to renew`
      );
    }

    job.renewals = job.renewals || [];
    job.renewals.push({
      previousDeadline: job.applicationDeadline,
      newDeadline,
      renewedAt: new Date(),
    });
    job.applicationDeadline = newDeadline;
    job.jobStatus = 'active';
    job.expiryNotifiedAt = undefined; // fresh cycle — notify again if this date also passes unfilled
    await job.save();

    sendResponse(res, 200, true, 'Job renewed — candidates can now apply until the new date', job);
  } catch (error) {
    console.error('renewJob:', error);
    sendResponse(res, 500, false, error.message);
  }
};

module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getRecruiterJobs,
  renewJob,
};
