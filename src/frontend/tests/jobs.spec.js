import { test, expect } from '@playwright/test';
import { USERS } from './support/users';
import { API_URL, apiLogin, authHeader, signInAs } from './support/auth';

/**
 * The demo dataset's job deadlines have all passed by now, so these tests post
 * their own active job through the API and delete it afterwards. That keeps the
 * assertions independent of how old the seeded data is.
 */
const RUN_ID = Date.now().toString(36);
const JOB = {
  title: `QA Automation Engineer ${RUN_ID}`,
  description: 'Temporary listing created by the Playwright E2E suite.',
  requiredSkills: ['Playwright', 'JavaScript'],
  experienceRequired: '0-2 years',
  qualificationRequired: 'B.E / B.Tech',
  salaryRange: { min: 4, max: 8 },
  location: 'Surat',
  employmentType: 'full-time',
  numberOfVacancies: 2,
  applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  category: ['Engineering'],
  companyName: 'QA Test Labs',
};

let recruiterToken;
let jobId;

test.beforeAll(async ({ request }) => {
  const session = await apiLogin(request, USERS.recruiter);
  recruiterToken = session.token;

  const response = await request.post(`${API_URL}/jobs`, {
    headers: authHeader(recruiterToken),
    data: JOB,
  });
  const body = await response.json().catch(() => ({}));
  expect(response.status(), `could not create the test job: ${JSON.stringify(body)}`).toBe(201);
  jobId = body.data._id;
});

test.afterAll(async ({ request }) => {
  if (!jobId) return;
  await request.delete(`${API_URL}/jobs/${jobId}`, { headers: authHeader(recruiterToken) });
});

test.describe('Job search', () => {
  test('lists active jobs and asks anonymous visitors to log in', async ({ page }) => {
    await page.goto('/jobs');

    await expect(page.getByRole('heading', { name: 'Browse Jobs' })).toBeVisible();
    await expect(page.getByText(/^\d+ jobs found$/)).toBeVisible();
    await expect(page.getByText(JOB.title, { exact: true })).toBeVisible();
    await expect(page.getByText(JOB.companyName, { exact: true }).first()).toBeVisible();

    await expect(page.getByRole('link', { name: 'Login to Apply' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apply Now' })).toHaveCount(0);
  });

  test('keyword filter narrows the list down to the matching job', async ({ page }) => {
    await page.goto('/jobs');
    const count = page.getByText(/^\d+ jobs found$/);
    await expect(count).toBeVisible();

    await page.getByPlaceholder('Job title, skills, company...').fill(JOB.title);

    await expect(count).toHaveText('1 jobs found');
    await expect(page.getByText(JOB.title, { exact: true })).toBeVisible();
  });

  test('an empty result shows the empty state and Clear Filters restores the list', async ({ page }) => {
    await page.goto('/jobs');
    const search = page.getByPlaceholder('Job title, skills, company...');

    await search.fill('zzz-no-such-job-zzz');
    await expect(page.getByText('No jobs found')).toBeVisible();
    await expect(page.getByText('Try adjusting your search filters')).toBeVisible();

    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await expect(search).toHaveValue('');
    await expect(page.getByText(JOB.title, { exact: true })).toBeVisible();
  });

  test('a logged-in student can apply instead of being sent to login', async ({ page }) => {
    await signInAs(page, USERS.student, '/jobs');

    await expect(page.getByRole('heading', { name: 'Browse Jobs' })).toBeVisible();
    await expect(page.getByText(JOB.title, { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apply Now' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Login to Apply' })).toHaveCount(0);
  });
});
