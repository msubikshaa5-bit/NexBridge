# NexBridge: Backend Plan (real-time interview room, AI, tracking)

Status: PLAN ONLY. None of the endpoints below exist yet. Existing working endpoints (auth, health) stay unchanged.

## 1. Architecture
- Express REST API (existing) + **Socket.io** on the same HTTP server for chat and room events.
- **WebRTC** for optional video/voice (browser to browser). Socket.io is only the signaling channel.
- **STUN** (public, free) for dev. **TURN** (coturn or a managed service) for production, otherwise some networks cannot connect.
- AI calls happen **server-side only** (API key in `.env`, never in the frontend).
- File upload with `multer`; PDF text extraction with `pdf-parse` (or extract in browser as the frontend already does).

## 2. MongoDB collections (new)
| Collection | Key fields |
|---|---|
| MockInterview | studentId, alumniId, topic, note, status (pending/scheduled/declined/completed/cancelled), scheduledAt, startedAt, endedAt |
| ChatMessage | interviewId, senderId, role, text, createdAt |
| Feedback | interviewId, alumniId, scores{technical,problemSolving,communication,confidence}, strengths, improvements, comments, recommendation |
| Application | jobId, studentId, status (Applied/Under Review/Shortlisted/Interview/Offer/Rejected), history[{status,at,by}] |
| ResumeAnalysis | studentId, resumeText (or fileRef), skills[], matches[], gaps[], learning[], createdAt |
| Notification | userId, text, type (application/interview/mentorship/job/feedback), read, createdAt |
| Profile (extend User) | headline, location, phone, links{linkedin,github,portfolio}, openTo, photoUrl, bannerUrl, experience[], education[], certifications[], projects[] |

## 3. Proposed REST endpoints (all JWT-protected)
| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | /api/mock-interviews | student | request (alumniId, topic, note) |
| GET | /api/mock-interviews | both | list own (student: sent, alumni: received) |
| PATCH | /api/mock-interviews/:id/schedule | alumni | set scheduledAt, status=scheduled (reject past dates) |
| PATCH | /api/mock-interviews/:id/decline | alumni | decline |
| PATCH | /api/mock-interviews/:id/cancel | student | cancel |
| PATCH | /api/mock-interviews/:id/end | alumni | status=completed, endedAt |
| POST | /api/mock-interviews/:id/feedback | alumni | save feedback (only after completed, once) |
| GET | /api/mock-interviews/:id/messages | participants | chat history |
| POST | /api/applications | student | apply (jobId) |
| GET | /api/applications | both | student: own, alumni: for jobs they posted |
| PATCH | /api/applications/:id/status | alumni (job owner) | change status, push history, create notification |
| DELETE | /api/applications/:id | student | withdraw |
| POST | /api/ai/resume-analysis | student | body {text}; server loads open jobs itself |
| GET | /api/notifications | both | list (id, text, read, createdAt) |
| PATCH | /api/notifications/read | both | mark all (or given ids) read |
| DELETE | /api/notifications/:id, /api/notifications | both | delete one / clear all |
| GET / PUT | /api/profile | both | profile fields, experience, education, certifications, projects, skills, links |
| POST | /api/profile/photo, /api/profile/banner | both | multipart image upload (multer + Cloudinary/S3); validate type and size, return the URL |

## 4. Socket.io design
- Auth: client connects with `{ auth: { token } }`; verify JWT in `io.use()`.
- Room per interview: `interview:<id>`. On `join`, check the user is the student or alumni of that interview and status is scheduled.
- Events: `room:join`, `chat:send` -> broadcast `chat:message` (and persist to ChatMessage), `room:end`, `presence:update`.
- WebRTC signaling events: `rtc:offer`, `rtc:answer`, `rtc:ice`. Server only relays to the other participant.
- Join window: allow joining from 10 minutes before `scheduledAt` until `endedAt` (the frontend demo lets you join any time).

## 5. AI resume analysis (server)
1. Receive resume text. Load open jobs (title, company, required skills) from MongoDB.
2. Call the AI model with a strict JSON-only prompt; validate the response shape before returning.
3. Return `{ skills, summary, matches:[{id,score,reason,missing}], gaps:[{skill,priority,why}], learning:[{skill,resource,type,duration}] }` (this matches what the frontend already renders).
4. Add per-user rate limiting, cap resume length (about 6,000 characters), never log resume text.
5. Ask the model for course names, not URLs (avoids invented links), or curate your own resource list.

## 6. Security checklist
- Never trust role from the client: read it from the JWT.
- Authorize every action by ownership (only the job owner changes applicant status; only the interview's alumni schedules or gives feedback).
- Validate all inputs (zod / joi); sanitize chat text (the frontend escapes by default).
- CORS: allow only `http://localhost:5173` in dev and your real domain in production.
- Keep secrets in `.env`; do not commit them.

## 7. Rollout order
1. Applications API (apply, list, status change) + notifications. Frontend: set DEMO=false for that feature.
2. Mock interview REST (request, schedule, decline, feedback).
3. Socket.io chat for the Interview Room.
4. AI resume analysis endpoint.
5. WebRTC video/voice with TURN.
6. Tests (supertest for REST, socket.io-client for events) and rate limits.
