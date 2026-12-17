# RUNBOOK — Online Job Portal (`C:\online-job-portal`)

Everything is pre-staged: `node_modules` are fully installed for both apps, both `.env`
files exist, MongoDB 8.3 and Node.js 24 are installed on this machine.

## One-command start

Double-click **`start-app.cmd`**, or run in any terminal:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start-app.ps1
```

The launcher is idempotent (safe to re-run) and does this in order:

1. Starts MongoDB if nothing is listening on `27017` (Windows service first, `mongod.exe` fallback)
2. `npm install` in `src\backend` and `src\frontend` (offline-friendly)
3. Seeds the demo dataset — `src\backend\scripts\seedDemoData.js`
4. Starts the **backend on http://localhost:5000** and the **frontend on http://localhost:3000** (detached, keeps running after the window closes)
5. Writes `logs\launcher.log`, `logs\backend.out.log`, `logs\backend.err.log`, `logs\seed.log`, `logs\frontend.out.log`
6. Probes `http://localhost:5000/health` and records the result

## Manual start (two terminals)

```powershell
# Terminal 1 — backend
cd C:\online-job-portal\src\backend
node scripts\seedDemoData.js     # optional, idempotent demo data
node server.js

# Terminal 2 — frontend
cd C:\online-job-portal\src\frontend
npm start
```

## Logins

| Role        | Where to log in              | Email / username          | Password      |
|-------------|------------------------------|---------------------------|---------------|
| Admin       | `/staff-login` → Admin       | username `MCA_09`         | `MC@_09`      |
| Recruiter   | `/staff-login` → Recruiter   | `recruiter@company.com`   | `Demo@1234`   |
| Coordinator | `/staff-login` → Coordinator | `coordinator@college.edu` | `Demo@1234`   |
| Student     | `/login`                     | `student@college.edu`     | `Demo@1234`   |
| Job seeker  | `/login`                     | `jobseeker@demo.com`      | `Demo@1234`   |
| Student 2   | `/login`                     | `student2@college.edu`    | `Demo@1234`   |

Admin can also log in through `/login` with `admin@jobportal.com` / `MC@_09`.

## What the seeder creates

- 6 verified users (all roles) plus role-specific profiles
- 6 **active** jobs from "NovaTech Solutions" (full-time, internship, contract; remote/on-site)
- 9 applications covering every status: applied / shortlisted / rejected / selected
- 3 interviews (online + offline) with future dates
- 6 notifications, 3 announcements, 4 learning materials, 2 quizzes
- 1 placement drive, 1 pending drive request, 1 open complaint
- Sample resume: `src\backend\uploads\resumes\sample-resume.html` (used as `resumeUrl`)

Re-running the seeder never duplicates records or overwrites edits.

## Verify everything (smoke test)

With the backend running:

```powershell
cd C:\online-job-portal\nnode src\backend\scripts\smokeTest.js
```

69 checks across every feature area — health/stats, all six role logins, jobs,
applications, interview scheduling (meeting-link and past-date validation),
quizzes (submit + grading), learning, chat, notifications, complaints, reports,
and the admin/recruiter/coordinator dashboards, plus auth-guard checks. Prints a
PASS/FAIL summary and exits non-zero on failure.

## Email delivery

Gmail credentials in `src\backend\.env` are rejected by Google (`535-5.7.8`), so
mail falls back to **Ethereal dev mode**: emails are generated for real, and the
preview URL is printed in `logs\backend.out.log` (search for `EMAIL SENT`). To
send to real inboxes, create a Gmail **App Password** and set `GMAIL_USER` /
`GMAIL_PASS` in `src\backend\.env`, then restart the backend.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Backend exits with "Port 5000 is already in use" | Something else owns 5000 — stop it, or set `PORT` in `src\backend\.env` |
| Frontend prompts about another port | Something owns 3000 — free it or set `PORT` in the frontend shell |
| `Error connecting to MongoDB` | Check `Get-Service *mongo*`; `mongod` must listen on `27017` |
| Login says "verify your email" | Seeded users are pre-verified; new registrations show the OTP on screen (`devOtp`) and in the backend console |
| Frontend can't reach the API | Confirm `src\frontend\.env` has `REACT_APP_API_BASE_URL=http://localhost:5000/api` and restart `npm start` |
| Clean rebuild of the frontend | `cd src\frontend && npm run build` |

## Files added by this session

- `start-app.ps1` / `start-app.cmd` — one-command launcher
- `src\backend\scripts\seedDemoData.js` — idempotent demo dataset
- `src\backend\scripts\smokeTest.js` — 69-check end-to-end feature audit
- `src\backend\uploads\resumes\sample-resume.html` — resume used by seeded applications
- `src\backend\controllers/statsController.js` + `routes/statsRoutes.js` — live homepage counters
- `RUNBOOK.md` — this file
