/**
 * One-off backfill for interviews created before the Interview Management upgrade.
 * Idempotent — safe to run more than once.
 *
 *   node scripts/migrateInterviews.js
 *
 * Fills jobId / jobTitle / companyName / candidateType from the linked
 * application, and copies the legacy `venue` into meetingLink (online) or
 * location (offline) so old records render in the new UI.
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const User = require('../models/User');
const connectDB = require('../config/db');

const run = async () => {
  await connectDB();

  const legacy = await Interview.find({
    $or: [
      { jobId: { $exists: false } },
      { jobId: null },
      { candidateType: { $exists: false } },
      { candidateType: null },
      { mode: 'online', meetingLink: { $in: [null, '', undefined] }, venue: { $nin: [null, '', undefined] } },
      { mode: 'offline', location: { $in: [null, '', undefined] }, venue: { $nin: [null, '', undefined] } },
    ],
  });

  console.log(`Found ${legacy.length} interview document(s) to backfill`);

  let updated = 0;
  for (const interview of legacy) {
    let changed = false;

    if (interview.venue) {
      if (interview.mode === 'online' && !interview.meetingLink) {
        interview.meetingLink = interview.venue;
        changed = true;
      }
      if (interview.mode === 'offline' && !interview.location) {
        interview.location = interview.venue;
        changed = true;
      }
    }

    const application = await Application.findById(interview.applicationId).populate('jobId');
    if (application?.jobId) {
      if (!interview.jobId) { interview.jobId = application.jobId._id; changed = true; }
      if (!interview.jobTitle) { interview.jobTitle = application.jobId.title; changed = true; }
      if (!interview.companyName) { interview.companyName = application.jobId.companyName; changed = true; }
    }

    if (!interview.candidateType) {
      const candidate = await User.findById(interview.candidateId).select('role');
      if (candidate && ['student', 'jobseeker'].includes(candidate.role)) {
        interview.candidateType = candidate.role;
        changed = true;
      }
    }

    if (changed) {
      // Skip validation: legacy documents may still miss fields the new schema expects.
      await Interview.updateOne({ _id: interview._id }, { $set: interview.toObject() });
      updated += 1;
    }
  }

  console.log(`Backfilled ${updated} interview document(s)`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Migration failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
