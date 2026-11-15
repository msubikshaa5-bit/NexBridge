# NexBridge Backend

Node.js + Express + MongoDB Atlas API for the NexBridge React frontend.

## 1. Configure MongoDB Atlas
1. In MongoDB Atlas, create a database user and copy the connection string.
2. In Network Access, allow your current development IP address. Avoid `0.0.0.0/0` except temporarily for troubleshooting.
3. Copy `.env.example` to `.env`. Replace the MongoDB URI username/password and set a unique JWT secret of at least 32 characters.

Example Windows PowerShell commands (run inside `backend`):

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Edit `.env` before starting the server. The API listens on `http://localhost:5000`.

## 2. Create an admin account (optional)
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (12+ characters) in `.env`, then run:

```powershell
npm run create-admin
```

Public registration intentionally accepts only `student` and `alumni`; it cannot create admin accounts.

## 3. Run the frontend
Open a second terminal in the `nexbridge-frontend` folder (the folder containing the frontend `package.json`):

```powershell
npm install
npm run dev
```

The frontend `.env.example` already points to `http://localhost:5000`. To configure it locally, copy it to `.env`. Restart Vite after changing environment variables.

## 4. Test
Open `http://localhost:5000/api/health`; it should return `{ "status": "ok", "service": "NexBridge API" }`. Then use the frontend Register and Login forms. Registration saves the user to MongoDB Atlas and passwords are stored as bcrypt hashes. A JWT is saved in browser localStorage and checked on page refresh.

## Endpoints
- `GET /api/health`
- `POST /api/auth/register` body: `{ "name", "email", "password", "role" }`
- `POST /api/auth/login` body: `{ "email", "password", "role" }`
- `GET /api/auth/me` (Bearer token required)
- `GET /api/profile` (Bearer token required)
- `PUT /api/profile` (Bearer token required; profile fields only)

Only authentication and basic profile persistence are connected in this initial backend. Jobs, mentorship, applications, notifications, mock interviews, chat, and AI resume analysis still need their own API endpoints and frontend integration; the frontend's other demo features are intentionally not switched off.

## Security notes
- Never share or commit `.env`.
- Never put MongoDB credentials or JWT secrets in frontend environment variables.
- Use a strong unique database password and JWT secret.
- Configure `CLIENT_URL` to the exact frontend origin when deploying.
