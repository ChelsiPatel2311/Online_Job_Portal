import { test, expect } from '@playwright/test';
import { USERS } from './support/users';
import { API_ORIGIN, API_URL, authHeader } from './support/auth';

test.describe('REST API', () => {
  test('health check reports the server is running', async ({ request }) => {
    const response = await request.get(`${API_ORIGIN}/health`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ success: true });
  });

  for (const role of ['admin', 'recruiter', 'coordinator', 'student', 'jobseeker']) {
    test(`issues a token for the seeded ${role} account`, async ({ request }) => {
      const user = USERS[role];
      const response = await request.post(`${API_URL}/auth/login`, {
        data: { email: user.email, password: user.password },
      });
      const body = await response.json();

      expect(response.status(), body.message).toBe(200);
      expect(body.data.token).toEqual(expect.any(String));
      expect(body.data.user).toMatchObject({ email: user.email, role: user.role });
    });
  }

  test('rejects a wrong password with 401', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login`, {
      data: { email: USERS.student.email, password: 'definitely-wrong' },
    });

    expect(response.status()).toBe(401);
    expect((await response.json()).message).toMatch(/invalid email or password/i);
  });

  test('protected endpoints require a token', async ({ request }) => {
    const response = await request.get(`${API_URL}/admin/stats/dashboard`);

    expect(response.status()).toBe(401);
    expect((await response.json()).message).toMatch(/no token/i);
  });

  test('role guard blocks a recruiter from admin endpoints', async ({ request }) => {
    const login = await request.post(`${API_URL}/auth/login`, {
      data: { email: USERS.recruiter.email, password: USERS.recruiter.password },
    });
    const { token } = (await login.json()).data;

    const response = await request.get(`${API_URL}/admin/stats/dashboard`, {
      headers: authHeader(token),
    });

    expect(response.status()).toBe(403);
    expect((await response.json()).message).toMatch(/not authorized/i);
  });

  test('public job feed returns active jobs with pagination', async ({ request }) => {
    const response = await request.get(`${API_URL}/jobs?status=active`);
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(Array.isArray(body.data.jobs)).toBe(true);
    expect(body.data.pagination).toMatchObject({
      page: expect.any(Number),
      limit: expect.any(Number),
      total: expect.any(Number),
    });
    for (const job of body.data.jobs) {
      expect(job.jobStatus).toBe('active');
    }
  });
});
