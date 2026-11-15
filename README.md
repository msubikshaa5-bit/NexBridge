# NexBridge Frontend (React + Vite)

Student-Alumni networking and career guidance platform.
Theme: rose pink + purple, light/dark automatic, fully responsive.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build
```
Optional: copy `.env.example` to `.env` and set `VITE_API_URL` (default `http://localhost:5000`).

## Routes
| Path | Who | Page |
|---|---|---|
| `/` | public | Landing page |
| `/login` | public | Login / Register (role cards, password strength) |
| `/app/dashboard` | both | Dashboard |
| `/app/jobs`, `/app/notifications`, `/app/profile` | both | Jobs, Notifications, LinkedIn-style profile |
| `/app/room/:id` | both | Interview Room (chat, timer) |
| `/app/alumni`, `requests`, `resume`, `applications`, `mock` | student | Directory, My Requests, Resume & AI Match, Application tracker, Mock Interviews |
| `/app/inbox`, `mock-requests`, `post`, `my-posts`, `applicants` | alumni | Mentorship Requests, Interview Requests, Post, My Posts, Applicants |

Protected routes: `/app/*` needs a session, and each role-only page redirects to the dashboard for the other role.

## Structure
```
src/
  main.jsx / App.jsx        routing, protected routes, role guard (<Only role=...>)
  styles.css                the whole design system (tokens, dark mode, landing #land, login, app)
  utils.js                  pure helpers (notification types, profile strength, image resize...)
  context/AppContext.jsx    session + profile + app state, toast, modal, actions
  services/api.js           fetch wrapper + DEMO flag
  services/ai.js            resume analysis (demo rule-based engine, real endpoint proposed)
  data/demo.js              SAMPLE DATA ONLY (kept separate from real API code)
  components/               Layout (sidebar/nav), JobCard, ui helpers (PageHead, Emp, Chip, ConfirmBox, Stepper)
  pages/                    Landing, Auth, Dashboard, Alumni, Mentorship, Jobs, Resume,
                            Applications, Mock, Room, Notifications, Profile
```

## Demo mode
`DEMO = true` in `services/api.js`: all data lives in memory (resets on refresh), login accepts any valid email/password,
and the resume analyzer is a built-in rule-based engine. Profile photo and cover are stored in memory as resized JPEG data URLs.
Every place that must call the backend is marked `TODO(api)`. Wire them to your REST endpoints one by one.
Endpoints marked "proposed" in the code and in BACKEND_PLAN.md do not exist yet.

## Flows to test
1. Landing -> Join as Student -> register -> Resume & AI Match -> Apply -> My Applications.
2. Find Alumni -> Mock interview -> request. Logout.
3. Login as Alumni -> Interview Requests -> Accept & set date -> Join interview room -> chat -> End interview -> feedback.
4. Alumni: Applicants -> change status. Login as Student again to see the tracker, notifications and feedback.
5. Profile: upload photo and cover, edit intro, add experience/education/skills/certifications/projects.

## Tested
`npm run build` passes, and an end-to-end jsdom run covered landing, register/login (both roles), every page, apply, mock request,
scheduling, interview room chat, feedback, profile editing, notifications, logout and the role guard with no runtime errors.
Not visually checked on a real device, so give the layout a quick look on mobile.
