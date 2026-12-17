const WEIGHTS = {
  skillMatch:         40,  // skills overlap
  qualificationMatch: 25,  // education level / course
  experienceMatch:    20,  // work-experience fit
  locationMatch:      10,  // city / state proximity
  employmentType:      5,  // job-type preference
};

const norm = (s) => (s || '').toLowerCase().trim();

const splitSkills = (str) =>
  (str || '')
    .split(/[,;|/]/)
    .map((s) => s.trim())
    .filter(Boolean);

const flattenJobSkills = (arr) =>
  (arr || []).flatMap((s) => splitSkills(s)).map(norm);

const buildUserSkills = (profile) =>
  [
    ...(profile?.technicalSkills || []),
    ...(profile?.softSkills      || []),
    ...(profile?.toolsKnown      || []),
    ...(profile?.certifications  || []),
  ].flatMap((s) => splitSkills(s)).map(norm);

const skillsMatch = (jobSkill, userSkill) => {
  if (jobSkill === userSkill) return true;
  const clean = (s) => s.replace(/[\s.]/g, '');
  if (clean(jobSkill) === clean(userSkill)) return true;
  if (jobSkill.includes(userSkill) || userSkill.includes(jobSkill)) return true;
  return false;
};

const QUAL_RANK = {
  '10th':     1,
  '12th':     2,
  diploma:    3,
  bachelor:   4,
  master:     5,
  phd:        6,
};

const QUAL_KEYWORDS = [
  { rank: 6, words: ['phd', 'doctorate'] },
  { rank: 5, words: ['master', 'mca', 'msc', 'mba', 'me', 'm.tech', 'mtech', 'mscit'] },
  { rank: 4, words: ['bachelor', 'bca', 'bsc', 'be', 'b.tech', 'btech', 'bscit', 'ba', 'b.e'] },
  { rank: 3, words: ['diploma'] },
  { rank: 2, words: ['12th', '12', 'hsc', 'higher secondary', 'intermediate'] },
  { rank: 1, words: ['10th', '10', 'ssc', 'matriculation'] },
];

const detectQualRank = (text) => {
  const t = norm(text);
  for (const { rank, words } of QUAL_KEYWORDS) {
    if (words.some((w) => t.includes(w))) return rank;
  }
  return 0;
};

const userMaxQualRank = (profile) => {
  // Qualification enum values are capitalised in the schema ("Bachelor"), so normalise before lookup
  const fromArray = (profile?.qualifications || []).map((q) => QUAL_RANK[norm(q.qualification)] || 0);
  const fromCourse = profile?.course ? detectQualRank(profile.course) : 0;
  return Math.max(0, ...fromArray, fromCourse);
};

const QUAL_LABELS = {
  1: '10th', 2: '12th', 3: 'Diploma', 4: 'Bachelor', 5: 'Master', 6: 'PhD',
};

const parseMinYears = (text) => {
  const t = norm(text);
  if (!t || t.includes('fresher') || t === '0' || t.includes('no exp')) return 0;
  const range = t.match(/(\d+)\s*[-–to]+\s*(\d+)/);
  if (range) return parseInt(range[1], 10);
  const bare = t.match(/^(\d+)/);
  if (bare) return parseInt(bare[1], 10);
  return 0;
};

const countUserYears = (profile) => {
  const exp = profile?.experience || [];
  if (exp.length === 0) return 0;
  let years = 0;
  exp.forEach((e) => {
    if (!e.type || e.type === 'None') return;
    const d = norm(e.duration || '');
    const yMatch = d.match(/(\d+)\s*year/);
    const mMatch = d.match(/(\d+)\s*month/);
    if (yMatch) years += parseInt(yMatch[1], 10);
    else if (mMatch) years += parseInt(mMatch[1], 10) / 12;
    else years += 0.5;
  });
  return years;
};

const scoreJob = (job, profile) => {
  let score = 0;
  const breakdown = {};

  // ── 1. Skill match (40 pts) ──
  const userSkills = buildUserSkills(profile);
  const jobSkills  = flattenJobSkills(job.requiredSkills);

  if (jobSkills.length > 0) {
    const matchedList = jobSkills.filter((js) => userSkills.some((us) => skillsMatch(js, us)));
    const skillScore = Math.round((matchedList.length / jobSkills.length) * WEIGHTS.skillMatch);
    score += skillScore;
    breakdown.skillMatch = {
      score:         skillScore,
      matched:       matchedList.length,
      total:         jobSkills.length,
      matchedSkills: matchedList,
    };
  } else {
    const half = Math.round(WEIGHTS.skillMatch * 0.5);
    score += half;
    breakdown.skillMatch = { score: half, matched: 0, total: 0, matchedSkills: [] };
  }

  // ── 2. Qualification match (25 pts) ──
  const userQual = userMaxQualRank(profile);
  const jobQual  = detectQualRank((job.qualificationRequired || '') + ' ' + (job.category || ''));

  let qualScore = 0;
  if (jobQual === 0 || userQual >= jobQual) {
    qualScore = WEIGHTS.qualificationMatch;
  } else if (userQual === jobQual - 1) {
    qualScore = Math.round(WEIGHTS.qualificationMatch * 0.6);
  } else if (userQual > 0) {
    qualScore = Math.round(WEIGHTS.qualificationMatch * 0.3);
  }
  score += qualScore;
  breakdown.qualificationMatch = { score: qualScore, userQual, jobQual };

  // ── 3. Experience match (20 pts) ──
  const reqYears  = parseMinYears(job.experienceRequired);
  const userYears = countUserYears(profile);
  const isFresher = norm(profile?.workStatus) === 'fresher' || userYears === 0;

  let expScore = 0;
  if (reqYears === 0 || userYears >= reqYears) {
    expScore = WEIGHTS.experienceMatch;
  } else if (userYears >= reqYears * 0.5) {
    expScore = Math.round(WEIGHTS.experienceMatch * 0.6);
  } else if (!isFresher) {
    expScore = Math.round(WEIGHTS.experienceMatch * 0.3);
  } else {
    expScore = Math.round(WEIGHTS.experienceMatch * 0.15);
  }
  score += expScore;
  breakdown.experienceMatch = { score: expScore, reqYears, userYears };

  // ── 4. Location match (10 pts) ──
  const userCity  = norm(profile?.city);
  const userState = norm(profile?.state);
  const jobLoc    = norm(job.location);

  let locScore = 0;
  if (jobLoc.includes('remote') || jobLoc.includes('anywhere') || jobLoc.includes('work from home')) {
    locScore = WEIGHTS.locationMatch;
  } else if (userCity && jobLoc.includes(userCity)) {
    locScore = WEIGHTS.locationMatch;
  } else if (userState && jobLoc.includes(userState)) {
    locScore = Math.round(WEIGHTS.locationMatch * 0.6);
  }
  score += locScore;
  breakdown.locationMatch = { score: locScore };

  // ── 5. Employment type (5 pts) ──
  const empType = norm(job.employmentType);
  let typeScore = 0;
  if (isFresher && (empType === 'internship' || empType === 'part-time')) {
    typeScore = WEIGHTS.employmentType;
  } else if (!isFresher && (empType === 'full-time' || empType === 'contract')) {
    typeScore = WEIGHTS.employmentType;
  } else if (empType === 'full-time') {
    typeScore = Math.round(WEIGHTS.employmentType * 0.6);
  } else {
    typeScore = Math.round(WEIGHTS.employmentType * 0.4);
  }
  score += typeScore;
  breakdown.employmentType = { score: typeScore };

  const matchPercentage = Math.min(100, Math.max(0, score));
  return { score, matchPercentage, breakdown };
};

module.exports = {
  WEIGHTS,
  norm,
  splitSkills,
  flattenJobSkills,
  buildUserSkills,
  skillsMatch,
  QUAL_RANK,
  QUAL_LABELS,
  detectQualRank,
  userMaxQualRank,
  parseMinYears,
  countUserYears,
  scoreJob,
};
