const Job              = require('../models/Job');
const User             = require('../models/User');
const CompanyProfile   = require('../models/CompanyProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const StudentProfile   = require('../models/StudentProfile');
const Application      = require('../models/Application');
const sendResponse     = require('../utils/responseHandler');

const clean = (value) => (value || '').trim();

/**
 * GET /api/stats/home  (public)
 * Live counters + company list for the landing page — replaces the hard-coded
 * marketing numbers.
 *
 *   activeJobs      jobs currently published (jobStatus = 'active')
 *   registeredUsers every account in the system
 *   companies       managed company profiles, falling back to the unique
 *                   company names seen on jobs / recruiter profiles
 *   placements      students marked 'placed' + candidates with a 'selected'
 *                   application (each candidate counted once)
 *   companyNames    [{ name, website }] — powers the "Trusted by Top Companies"
 *                   logos (website lets the UI fetch a real logo)
 */
const getHomeStats = async (req, res) => {
  try {
    const [activeJobs, registeredUsers, companyProfiles, placedProfiles, selectedApps,
           recruiterProfiles, jobCompanies] = await Promise.all([
      Job.countDocuments({ jobStatus: 'active' }),
      User.countDocuments({}),
      CompanyProfile.countDocuments({}),
      StudentProfile.find({ placementStatus: 'placed' }).select('userId').lean(),
      Application.find({ applicationStatus: 'selected' }).select('applicantId').lean(),
      RecruiterProfile.find({}).select('companyName companyWebsite').lean(),
      Job.distinct('companyName'),
    ]);

    // Unique companies known to the platform, keeping the website for logos.
    const companyMap = new Map();
    recruiterProfiles.forEach((p) => {
      const name = clean(p.companyName);
      if (name) companyMap.set(name, clean(p.companyWebsite));
    });
    jobCompanies.forEach((raw) => {
      const name = clean(raw);
      if (name && !companyMap.has(name)) companyMap.set(name, '');
    });

    const companies = companyProfiles || companyMap.size;
    const companyNames = [...companyMap.entries()]
      .slice(0, 8)
      .map(([name, website]) => ({ name, website }));

    const placedIds = new Set(placedProfiles.map((p) => String(p.userId)));
    const selectedOnly = selectedApps.filter(
      (app) => !placedIds.has(String(app.applicantId))
    ).length;

    sendResponse(res, 200, true, 'Homepage statistics retrieved', {
      activeJobs,
      registeredUsers,
      companies,
      placements: placedProfiles.length + selectedOnly,
      companyNames,
    });
  } catch (err) {
    console.error('getHomeStats:', err);
    sendResponse(res, 500, false, err.message);
  }
};

module.exports = { getHomeStats };
