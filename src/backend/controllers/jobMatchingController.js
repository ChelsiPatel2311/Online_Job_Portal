const Job              = require('../models/Job');
const JobseekerProfile = require('../models/JobseekerProfile');
const StudentProfile   = require('../models/StudentProfile');
const Application      = require('../models/Application');
const sendResponse     = require('../utils/responseHandler');
const {
  norm,
  splitSkills,
  skillsMatch,
  scoreJob,
} = require('../services/matchScoring');

// ── GET /api/jobs-match/recommendations ──────────────────────────────────────
const getRecommendations = async (req, res) => {
  try {
    const userId = req.user.userId;
    const role   = req.user.role;
    const limit  = Math.min(parseInt(req.query.limit) || 20, 50);

    // Load profile
    let profile = role === 'student'
      ? await StudentProfile.findOne({ userId })
      : await JobseekerProfile.findOne({ userId });

    if (!profile) {
      return sendResponse(res, 200, true, 'Complete your profile to get recommendations', {
        recommendations: [],
        profileComplete: false,
        message: 'Add your skills, education and experience to receive personalised job recommendations.',
      });
    }

    // Check if profile has at least minimal data
    const hasSkills = (
      (profile.technicalSkills?.length || 0) +
      (profile.softSkills?.length      || 0) +
      (profile.toolsKnown?.length      || 0)
    ) > 0;

    // Fetch active jobs + already-applied job IDs
    const [jobs, applied] = await Promise.all([
      Job.find({
        jobStatus: { $in: ['active', 'pending'] },
      }).lean(),
      Application.find({ applicantId: userId }).select('jobId').lean(),
    ]);

    const appliedIds = new Set(applied.map(a => String(a.jobId)));

    if (jobs.length === 0) {
      return sendResponse(res, 200, true, 'No active jobs at the moment', {
        recommendations: [],
        profileComplete: true,
        totalScored: 0,
      });
    }

    // Pre-build user skills for matched-skills display
    const rawUserSkills = [
      ...(profile.technicalSkills || []),
      ...(profile.softSkills      || []),
      ...(profile.toolsKnown      || []),
    ].flatMap(s => splitSkills(s));

    // Score all jobs
    const scored = jobs.map(job => {
      const { score, matchPercentage, breakdown } = scoreJob(job, profile);

      // Build matched skills list for display (original casing from job)
      const userSkillsNorm = rawUserSkills.map(norm);
      const matchedSkills  = (job.requiredSkills || [])
        .flatMap(s => splitSkills(s))
        .filter(js => userSkillsNorm.some(us => skillsMatch(norm(js), us)));

      return {
        _id:                 job._id,
        title:               job.title,
        companyName:         job.companyName,
        location:            job.location,
        employmentType:      job.employmentType,
        salaryRange:         job.salaryRange,
        applicationDeadline: job.applicationDeadline,
        requiredSkills:      job.requiredSkills,
        description:         job.description,
        category:            job.category,
        recruiterId:         job.recruiterId,
        numberOfVacancies:   job.numberOfVacancies,
        alreadyApplied:      appliedIds.has(String(job._id)),
        matchScore:          score,
        matchPercentage,
        breakdown,
        matchedSkills,
      };
    });

    // Sort descending by score
    scored.sort((a, b) => b.matchScore - a.matchScore);

    const recommendations = scored.slice(0, limit);

    sendResponse(res, 200, true, 'Job recommendations retrieved', {
      recommendations,
      profileComplete: true,
      hasSkills,
      totalScored: jobs.length,
      totalApplied: appliedIds.size,
    });
  } catch (err) {
    console.error('getRecommendations error:', err);
    sendResponse(res, 500, false, err.message);
  }
};

module.exports = { getRecommendations };
