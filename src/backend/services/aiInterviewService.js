/**
 * AI-assisted candidate shortlisting and interview question generation.
 *
 * Shortlisting uses an explainable local model built on the same weighted
 * scoring used by /api/jobs-match/recommendations (services/matchScoring.js).
 * Question generation with MODEL ANSWERS additionally uses the configured AI
 * provider (see services/aiChatService.js — real OpenAI key or the free
 * OpenAI-compatible fallback), falling back to the local question bank when
 * the provider is unavailable. Both only ever recommend — the recruiter makes
 * the final decision.
 */

const { completeWithMessages } = require('./aiChatService');

const StudentProfile   = require('../models/StudentProfile');
const JobseekerProfile = require('../models/JobseekerProfile');
const Resume           = require('../models/Resume');
const {
  norm,
  splitSkills,
  flattenJobSkills,
  skillsMatch,
  scoreJob,
  userMaxQualRank,
  detectQualRank,
  parseMinYears,
  countUserYears,
  QUAL_LABELS,
} = require('./matchScoring');

/* ── Candidate data ─────────────────────────────────────────────────────────── */

const loadCandidateData = async (userId, role) => {
  const profile = role === 'student'
    ? await StudentProfile.findOne({ userId }).lean()
    : await JobseekerProfile.findOne({ userId }).lean();

  const resume = await Resume.findOne({ userId }).sort({ updatedAt: -1 }).lean();

  return { profile: profile || null, resume: resume || null };
};

const resumeExperienceDuration = (entry) => {
  const parse = (v) => {
    if (!v) return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  };
  const start = parse(entry.startDate);
  if (!start) return '';
  const end = entry.isCurrent || !entry.endDate ? new Date() : parse(entry.endDate);
  if (!end) return '';
  const months = Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24 * 30.44)));
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years && rem) return `${years} year${years > 1 ? 's' : ''} ${rem} months`;
  if (years) return `${years} year${years > 1 ? 's' : ''}`;
  return `${rem || 1} months`;
};

/**
 * Merge profile + resume into the shape scoreJob() understands so a candidate
 * with a rich resume but a thin profile is still scored fairly.
 */
const buildCandidateSignals = (profile, resume) => {
  const p = profile || {};
  const r = resume || {};

  const resumeSkills = (r.skills || []).map((s) => s.name).filter(Boolean);
  const projectTech = (r.projects || [])
    .flatMap((pr) => splitSkills(pr.techStack))
    .filter(Boolean);
  const resumeCerts = (r.certifications || []).map((c) => c.name).filter(Boolean);

  const resumeQualifications = (r.education || [])
    .filter((e) => detectQualRank(`${e.degree || ''} ${e.fieldOfStudy || ''}`) > 0)
    .map((e) => ({ qualification: e.degree, courseName: e.fieldOfStudy }));

  const resumeExperience = (r.experience || [])
    .filter((e) => e.company || e.jobTitle)
    .map((e) => ({
      type: 'Full-time',
      companyName: e.company,
      role: e.jobTitle,
      duration: resumeExperienceDuration(e),
    }));

  const merged = {
    technicalSkills: [...(p.technicalSkills || []), ...resumeSkills, ...projectTech],
    softSkills:      p.softSkills || [],
    toolsKnown:      p.toolsKnown || [],
    certifications:  [...(p.certifications || []), ...resumeCerts],
    qualifications:  (p.qualifications || []).length ? p.qualifications : resumeQualifications,
    course:          p.course || (r.education || []).map((e) => e.degree).filter(Boolean).join(' '),
    experience:      (p.experience || []).length ? p.experience : resumeExperience,
    workStatus:      p.workStatus || '',
    city:            p.city || r.personalInfo?.location || '',
    state:           p.state || '',
  };

  const allSkills = [...new Set(splitSkills(merged.technicalSkills.join(', ')).map((s) => s.trim()).filter(Boolean))];
  const qualRank = userMaxQualRank(merged);
  const experienceYears = countUserYears(merged);

  return {
    merged,
    skills: allSkills,
    qualification: QUAL_LABELS[qualRank] || '',
    qualificationRank: qualRank,
    experienceYears: Math.round(experienceYears * 10) / 10,
    projects: (r.projects || []).map((pr) => pr.title).filter(Boolean),
    certifications: merged.certifications,
    city: merged.city,
    hasProfileData: !!profile || !!resume,
  };
};

/* ── Explainable scoring ────────────────────────────────────────────────────── */

const RECOMMENDATION_BANDS = [
  { min: 75, label: 'Strong match', advice: 'Recommended for interview — clear overlap with the job requirements.' },
  { min: 55, label: 'Good match',   advice: 'Likely suitable — worth a shortlisting review.' },
  { min: 35, label: 'Partial match',advice: 'Some gaps — review the resume before deciding.' },
  { min: 0,  label: 'Low match',    advice: 'Few matching requirements — the recruiter may still consider this candidate.' },
];

const scoreCandidateForJob = (job, profile, resume) => {
  const signals = buildCandidateSignals(profile, resume);
  const { matchPercentage, breakdown } = scoreJob(job, signals.merged);

  const jobSkillsRaw = (job.requiredSkills || []).flatMap((s) => splitSkills(s)).filter(Boolean);
  const candidateNorm = signals.skills.map(norm);

  const seen = new Set();
  const matchedSkills = [];
  const missingSkills = [];

  jobSkillsRaw.forEach((js) => {
    const key = norm(js);
    if (seen.has(key)) return;
    seen.add(key);
    if (candidateNorm.some((cs) => skillsMatch(key, cs))) matchedSkills.push(js);
    else missingSkills.push(js);
  });

  const band = RECOMMENDATION_BANDS.find((b) => matchPercentage >= b.min);

  const parts = [];
  if (jobSkillsRaw.length) {
    parts.push(matchedSkills.length
      ? `Matches ${matchedSkills.length} of ${seen.size} required skills (${matchedSkills.slice(0, 6).join(', ')}).`
      : `None of the listed required skills were found in the candidate profile.`);
    if (missingSkills.length) {
      parts.push(`Recommended to strengthen: ${missingSkills.slice(0, 5).join(', ')}.`);
    }
  }

  const jobQualRank = detectQualRank(`${job.qualificationRequired || ''} ${job.category || ''}`);
  if (signals.qualification) {
    parts.push(
      jobQualRank && signals.qualificationRank < jobQualRank
        ? `Qualification is ${signals.qualification}, below the ${job.qualificationRequired || 'required'} level.`
        : `Qualification: ${signals.qualification}${job.qualificationRequired ? ` (required: ${job.qualificationRequired})` : ''}.`
    );
  }

  const reqYears = parseMinYears(job.experienceRequired);
  parts.push(
    reqYears === 0
      ? 'Entry-level role — fresher candidates are acceptable.'
      : `Experience: ${signals.experienceYears || 0} year(s) against ${reqYears} year(s) required.`
  );

  if (signals.projects.length) parts.push(`Built ${signals.projects.length} project(s): ${signals.projects.slice(0, 3).join(', ')}.`);
  if (breakdown.locationMatch?.score > 0 && signals.city) parts.push(`Location ${signals.city} aligns with the job location.`);

  return {
    matchScore: matchPercentage,
    recommendation: band.label,
    advice: band.advice,
    matchedSkills,
    missingSkills,
    recommendedSkills: missingSkills.slice(0, 5),
    explanation: parts.join(' '),
    breakdown,
    candidateSummary: {
      skills: signals.skills.slice(0, 12),
      qualification: signals.qualification,
      experienceYears: signals.experienceYears,
      projects: signals.projects.slice(0, 4),
      certifications: signals.certifications.slice(0, 4),
      city: signals.city,
      profileComplete: signals.hasProfileData,
    },
  };
};

/* ── Interview question generator ───────────────────────────────────────────── */

const ROLE_QUESTION_BANK = [
  {
    match: ['frontend', 'react', 'angular', 'vue', 'ui developer', 'web developer'],
    questions: [
      'How do you manage state across components in a large React application?',
      'Explain how you would make a page responsive and accessible on mobile devices.',
      'How do you handle API failures and loading states in the UI?',
      'Describe how you optimise front-end performance for a slow page.',
    ],
  },
  {
    match: ['backend', 'node', 'express', 'api', 'server'],
    questions: [
      'How would you design and version a REST API for this role?',
      'Explain how you handle authentication and authorisation in Node.js.',
      'How do you optimise slow database queries and index usage?',
      'Describe your approach to input validation and error handling in an API.',
    ],
  },
  {
    match: ['full stack', 'fullstack', 'mern'],
    questions: [
      'Walk us through a full-stack feature you built end to end.',
      'How do you decide what logic belongs on the client versus the server?',
      'Explain how you keep the front end and API contract in sync.',
    ],
  },
  {
    match: ['data', 'analyst', 'ml', 'ai', 'python'],
    questions: [
      'Describe a data cleaning problem you solved and your approach.',
      'How do you validate the accuracy of a model or a report?',
      'Explain a time you communicated a data insight to a non-technical audience.',
    ],
  },
  {
    match: ['devops', 'cloud', 'aws', 'azure'],
    questions: [
      'Explain your CI/CD pipeline setup for a production service.',
      'How do you monitor and troubleshoot a failing deployment?',
      'Describe how you manage secrets and environment configuration.',
    ],
  },
  {
    match: ['mobile', 'android', 'ios', 'flutter'],
    questions: [
      'How do you handle offline data and sync in a mobile app?',
      'Describe your approach to app performance and battery usage.',
    ],
  },
];

const BEHAVIORAL_QUESTIONS = [
  'Tell me about a time you had to learn a new technology quickly for a deadline.',
  'Describe a disagreement with a teammate and how you resolved it.',
  'Give an example of a project that failed or missed its deadline. What did you change afterwards?',
  'Tell me about a time you received critical feedback. How did you respond?',
];

const HR_QUESTIONS = [
  'Why are you interested in this role and our company?',
  'What is your notice period and earliest possible joining date?',
  'What are your salary expectations for this position?',
  'Are you open to relocation or the work arrangement this role requires?',
  'Where do you see yourself in the next two to three years?',
];

const GENERIC_TECHNICAL = [
  'Explain the difference between a deep copy and a shallow copy with an example.',
  'How do you use Git branching in a team workflow?',
  'Walk us through how you debug a problem you cannot reproduce.',
];

const pick = (arr, n) => arr.slice(0, n);

const generateInterviewQuestions = (job) => {
  const title = norm(job.title || '');
  const description = norm(job.description || '');
  const haystack = `${title} ${description} ${flattenJobSkills(job.requiredSkills).join(' ')}`;

  const skillQuestions = flattenJobSkills(job.requiredSkills)
    .filter((s) => s.length > 1)
    .slice(0, 4)
    .map((skill) => {
      const label = skill.replace(/\b\w/g, (c) => c.toUpperCase());
      return `How have you used ${label} in a real project, and what challenges did you face?`;
    });

  const roleQuestions = ROLE_QUESTION_BANK
    .filter((bank) => bank.match.some((kw) => haystack.includes(kw)))
    .flatMap((bank) => bank.questions)
    .slice(0, 4);

  const technical = [...new Set([...skillQuestions, ...roleQuestions, ...GENERIC_TECHNICAL])].slice(0, 7);

  const roleSpecific = roleQuestions.length
    ? pick(roleQuestions, 3)
    : [`What interests you most about a ${job.title || 'this'} role, and which of your strengths fits it best?`];

  return {
    jobTitle: job.title || '',
    companyName: job.companyName || '',
    basedOn: {
      requiredSkills: (job.requiredSkills || []).flatMap((s) => splitSkills(s)).filter(Boolean),
      role: job.title || '',
    },
    technical,
    roleSpecific,
    behavioral: pick(BEHAVIORAL_QUESTIONS, 3),
    hr: pick(HR_QUESTIONS, 4),
    note: 'These are AI-suggested questions. Review, edit or remove them — they do not decide the recruitment outcome.',
  };
};

/* ── Interview Q&A with model answers (recruiter-only answers) ────────────── */

// Guidance for the fixed bank questions — what a strong answer should cover.
const ANSWER_GUIDANCE = {
  'Why are you interested in this role and our company?':
    'Strong answers connect the candidate\'s own goals to the role\'s day-to-day work and name something specific about the company (product, stack, mission). Generic praise without specifics scores low.',
  'What is your notice period and earliest possible joining date?':
    'Look for a concrete date or duration (e.g. "30 days" or "from 1st of next month"), honesty about obligations, and flexibility when they have spare time. Vague answers are a risk signal.',
  'What are your salary expectations for this position?':
    'A good answer gives a reasoned range tied to market rates and the candidate\'s experience, and leaves room to discuss benefits. Demanding a fixed number without justification scores lower.',
  'Are you open to relocation or the work arrangement this role requires?':
    'Direct yes/no plus practical details (timeline, constraints). Hedging on a requirement the role truly needs is a red flag.',
  'Where do you see yourself in the next two to three years?':
    'Growth plans that align with the role\'s ladder (deeper expertise or leading scope) score well. "Own my own company" style answers may signal short tenure.',
  'Explain the difference between a deep copy and a shallow copy with an example.':
    'Model answer: a shallow copy shares references to nested objects while a deep copy clones them recursively, so mutating a nested value in a deep copy never affects the original. Strong candidates give a code-level example (e.g. structuredClone / JSON pitfalls with Dates and functions) and mention when each is appropriate.',
  'How do you use Git branching in a team workflow.':
    'Model answer: short-lived feature branches off an always-green main, small reviewed PRs, rebase or merge with a documented convention, tags for releases. Good answers mention conflict handling and CI gates before merge.',
  'Walk us through how you debug a problem you cannot reproduce.':
    'Model answer: stabilize inputs (seeds, fixtures, feature flags), bisect recent changes, add targeted logging/telemetry, reproduce in a controlled environment (staging, container, older commit), and fix with a regression test so it cannot return.',
};

const answerGuidanceFor = (question) => {
  if (ANSWER_GUIDANCE[question]) return ANSWER_GUIDANCE[question];
  const skillMatch = /How have you used (.+?) in a real project/i.exec(question);
  if (skillMatch) {
    return `Strong answers name a real project, the candidate's exact contribution using ${skillMatch[1]}, a concrete challenge they hit and how they solved it, and a measurable outcome. Vague familiarity without a project story scores low.`;
  }
  return 'Strong answers use a concrete real-world example (ideally STAR structure), state the candidate\'s personal contribution rather than the team\'s, and finish with the outcome or what they learned.';
};

const QA_MAX_COUNT = 12;

const sanitizeQaItems = (raw, count = QA_MAX_COUNT) => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      question: String(item?.question || '').trim().slice(0, 600),
      answer:   String(item?.answer || '').trim().slice(0, 3000),
    }))
    .filter((item) => item.question.length > 0)
    .slice(0, count);
};

// Local template Q&A — used verbatim, or as a safety net when the AI provider
// fails. Keeps the feature useful with zero external dependency.
const templateQaItems = (job, count) => {
  const generated = generateInterviewQuestions(job);
  const ordered = [
    ...generated.technical.map((q) => ({ q, g: 'technical' })),
    ...generated.roleSpecific.map((q) => ({ q, g: 'role-specific' })),
    ...generated.behavioral.map((q) => ({ q, g: 'behavioral' })),
    ...generated.hr.map((q) => ({ q, g: 'hr' })),
  ];
  const seen = new Set();
  return ordered
    .filter(({ q }) => (seen.has(q) ? false : (seen.add(q), true)))
    .slice(0, count)
    .map(({ q, g }) => ({ question: q, answer: answerGuidanceFor(q), group: g }));
};

/**
 * Generate interview questions WITH suggested model answers for a job.
 * Answers are recruiter-only — candidate-facing APIs must strip them.
 * Tries the AI provider first; any failure falls back to the local bank.
 */
const generateInterviewQaItems = async (job, count = 8) => {
  const limit = Math.min(Math.max(Number(count) || 8, 3), QA_MAX_COUNT);
  const skills = flattenJobSkills(job.requiredSkills).filter(Boolean).slice(0, 10).join(', ');

  try {
    const messages = [
      {
        role: 'system',
        content:
          'You are an expert technical interviewer. Produce interview questions with model answers describing what a strong candidate should cover. ' +
          'Reply with ONLY a JSON array of objects like {"question": "...", "answer": "..."} — no markdown, no commentary, no code fences.',
      },
      {
        role: 'user',
        content:
          `Job: ${job.title || 'Software Engineer'} at ${job.companyName || 'the company'}.\n` +
          `Required skills: ${skills || 'not specified'}\n` +
          `Description: ${String(job.description || '').slice(0, 600)}\n\n` +
          `Generate ${limit} questions: mostly technical/role-specific for this job, plus 1 behavioral and 1 HR question. ` +
          'Each answer must be 2-4 sentences of interview guidance (what a strong answer includes / a model answer), not a script the candidate must recite.',
      },
    ];

    const reply = await completeWithMessages(messages);
    const jsonStart = reply.indexOf('[');
    const jsonEnd = reply.lastIndexOf(']');
    if (jsonStart === -1 || jsonEnd <= jsonStart) throw new Error('No JSON array in AI reply');

    const parsed = sanitizeQaItems(JSON.parse(reply.slice(jsonStart, jsonEnd + 1)), limit);
    if (parsed.length < 3) throw new Error('Too few usable Q&A items from AI');
    return parsed.map((item) => ({ ...item, source: 'ai' }));
  } catch (err) {
    console.warn('AI Q&A generation unavailable, using template bank:', err.message);
    return templateQaItems(job, limit).map((item) => ({ ...item, source: 'template' }));
  }
};

module.exports = {
  loadCandidateData,
  buildCandidateSignals,
  scoreCandidateForJob,
  generateInterviewQuestions,
  generateInterviewQaItems,
  sanitizeQaItems,
  RECOMMENDATION_BANDS,
};
