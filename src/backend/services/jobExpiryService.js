/**
 * Job expiry monitor.
 *
 * Runs on an interval (no extra npm dependency) and watches for ACTIVE jobs
 * whose application deadline has passed:
 *
 *  - Vacancies FULLY filled  → job is quietly marked 'expired' (nothing to do).
 *  - Vacancies NOT filled    → job is marked 'expired' AND the recruiter gets
 *    an email explaining the date is over, how many applications came in and
 *    how many vacancies are still open, with a call to action to RENEW the job
 *    (set a new application deadline) from the Recruiter Dashboard.
 *
 * After a renewal (POST /api/jobs/:jobId/renew) the job is active again with
 * the new date — if THAT date also passes unfilled, the monitor notifies again
 * and the recruiter can renew once more, indefinitely.
 *
 * The status flip to 'expired' happens BEFORE the email is sent, so a crash
 * mid-send can never duplicate an email for the same expiry event.
 */

const Job         = require('../models/Job');
const Application = require('../models/Application');
const sendEmail   = require('../utils/sendEmail');

const CHECK_INTERVAL_MS = 15 * 60 * 1000; // every 15 minutes
const DAY_MS = 24 * 60 * 60 * 1000;

const fmtDate = (d) => {
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
    });
  } catch {
    return 'n/a';
  }
};

const expiryEmail = ({ job, applications, filled, vacancies, daysOverdue }) => {
  const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/recruiter-dashboard`;
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
    <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:18px 24px">
      <h2 style="color:#fff;margin:0;font-size:18px">⏰ Application date is over</h2>
    </div>
    <div style="padding:24px;color:#333;font-size:14px;line-height:1.6">
      <p>Hi ${job.recruiterId?.fullName || 'Recruiter'},</p>
      <p>
        The application deadline for
        <strong>&ldquo;${job.title}&rdquo;</strong> at ${job.companyName}
        passed on <strong>${fmtDate(job.applicationDeadline)}</strong>
        (${daysOverdue} day${daysOverdue === 1 ? '' : 's'} ago),
        and the vacancy has <strong>not been fully completed</strong>.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <tr style="background:#f7f7fb">
          <td style="padding:10px 12px;border:1px solid #eee">Applications received</td>
          <td style="padding:10px 12px;border:1px solid #eee"><strong>${applications}</strong></td>
        </tr>
        <tr>
          <td style="padding:10px 12px;border:1px solid #eee">Vacancies filled</td>
          <td style="padding:10px 12px;border:1px solid #eee"><strong>${filled} of ${vacancies}</strong></td>
        </tr>
      </table>
      <p>
        The job is now marked <strong>Expired</strong> and no longer accepts
        applications. To continue receiving candidates, <strong>renew it and set
        a new last date</strong>:
      </p>
      <p style="text-align:center;margin:22px 0">
        <a href="${dashboardUrl}"
           style="background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;text-decoration:none;padding:12px 26px;border-radius:8px;font-weight:700;display:inline-block">
          Renew Job &amp; Set New Date
        </a>
      </p>
      <p style="color:#777;font-size:12px">
        If the new date also ends without the vacancies being filled you will
        receive this reminder again and can renew again.
      </p>
    </div>
    <div style="background:#f7f7fb;padding:12px 24px;color:#999;font-size:12px">
      JobPortal — Smart Career Portal · This is an automated notification.
    </div>
  </div>`;
};

/**
 * One pass of the monitor. Exported separately so it can be invoked directly
 * (tests / manual runs) without waiting for the interval.
 */
const checkExpiredJobs = async () => {
  const now = new Date();

  const expired = await Job.find({
    jobStatus: 'active',
    applicationDeadline: { $lt: now },
  }).populate('recruiterId', 'fullName email');

  let notified = 0;

  for (const job of expired) {
    try {
      // Applications & vacancy fill for this job
      const counts = await Application.aggregate([
        { $match: { jobId: job._id } },
        {
          $group: {
            _id: '$applicationStatus',
            count: { $sum: 1 },
          },
        },
      ]);
      const applications = counts.reduce((sum, c) => sum + c.count, 0);
      const filled = counts.find((c) => c._id === 'selected')?.count || 0;
      const vacancies = job.numberOfVacancies || 1;

      // Claim the expiry (and the notification slot) BEFORE emailing so a
      // crash can never double-send. A renewal re-activates the job and
      // clears this, starting the next cycle.
      job.jobStatus = 'expired';
      job.expiryNotifiedAt = now;
      await job.save();

      if (filled >= vacancies) {
        // All seats filled — nothing to renew, no nagging email.
        console.log(`📦 Job "${job.title}" expired — all ${vacancies} vacancies filled.`);
        continue;
      }

      const daysOverdue = Math.max(1, Math.round((now - new Date(job.applicationDeadline)) / DAY_MS));

      if (job.recruiterId?.email) {
        await sendEmail(
          job.recruiterId.email,
          `Action needed: application date for "${job.title}" is over`,
          expiryEmail({ job, applications, filled, vacancies, daysOverdue })
        );
      }
      notified += 1;
      console.log(`⏰ Job "${job.title}" expired with ${filled}/${vacancies} vacancies filled — renewal email sent to ${job.recruiterId?.email}`);
    } catch (err) {
      console.error(`jobExpiryMonitor: failed for job ${job._id}:`, err.message);
    }
  }

  return { checked: expired.length, notified };
};

const startJobExpiryMonitor = () => {
  const run = () => {
    checkExpiredJobs().catch((err) => console.error('jobExpiryMonitor:', err.message));
  };
  setTimeout(run, 10_000); // first pass shortly after boot
  const timer = setInterval(run, CHECK_INTERVAL_MS);
  timer.unref?.();
  console.log('⏰ Job expiry monitor enabled (checked every 15 min)');
  return timer;
};

module.exports = { startJobExpiryMonitor, checkExpiredJobs };
