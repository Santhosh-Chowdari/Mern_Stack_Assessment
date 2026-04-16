# User Management System (MERN)

Production-oriented **User Management System** with **JWT access + refresh tokens**, **RBAC** (Admin / Manager / User), **audit fields**, and a **React (Vite)** admin UI (Tailwind + Radix/ShadCN-style components, Redux Toolkit, Formik + Yup).

## Repository layout

- `backend/` — Express + MongoDB + Mongoose API
- `frontend/` — Vite + React + Redux Toolkit SPA

## Prerequisites

- Node.js 20+ recommended
- MongoDB 6+ (local or Atlas)

## Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET (long random strings)
npm install
npm run seed:admin
npm run dev
```

API listens on `http://localhost:5000` by default.

### Auth transport

- **Access token**: returned in JSON from `POST /api/auth/login`, stored in **`localStorage`** on the client, sent as `Authorization: Bearer …`.
- **Refresh token**: **httpOnly cookie** (`path=/api/auth`), rotated on `POST /api/auth/refresh`.

For **split deployments** (UI on Vercel, API on Render), set `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` in the API environment so the browser sends the refresh cookie on cross-site credentialed requests. Configure CORS `CLIENT_ORIGIN` to the exact Vercel URL.

## Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

In development, `vite.config.ts` proxies `/api` to `http://localhost:5000`, so you can leave `VITE_API_URL` empty.

For production builds, set `VITE_API_URL` to your public API origin (no trailing slash).

## Role model

| Role    | Capabilities (high level) |
|--------|----------------------------|
| Admin  | Full user CRUD, soft-delete (inactive), assign roles, list/filter users |
| Manager| List/filter users; update **non-Admin** users (no role changes) |
| User   | Own profile via `/api/profile` only |

## Main API routes

- `POST /api/auth/login` — body: `{ email, password }` → `{ user, accessToken }` + refresh cookie  
- `POST /api/auth/refresh` — refresh cookie → `{ accessToken }` (rotates refresh cookie)  
- `GET /api/users` — query: `page`, `limit`, `search`, `role`, `status` (Admin, Manager)  
- `POST /api/users` — create (Admin); optional `autoGeneratePassword`  
- `GET /api/users/:id` — Admin/Manager any; User **only self**  
- `PUT /api/users/:id` — RBAC (see server validation)  
- `DELETE /api/users/:id` — soft delete (Admin)  
- `GET /api/profile` / `PUT /api/profile` — authenticated user

## Deployment notes (Render + Vercel)

1. **MongoDB Atlas**: create cluster, whitelist Render outbound IPs (or `0.0.0.0/0` for simplicity), get connection string → `MONGO_URI` on Render.  
2. **API (Render)**: Web service, root `backend`, build `npm install`, start `npm start`. Set all `.env.example` variables. Use `COOKIE_SAME_SITE=none` + `COOKIE_SECURE=true` if UI and API are on different sites. Set `CLIENT_ORIGIN` to the Vercel URL.  
3. **UI (Vercel)**: root `frontend`, framework Vite, build `npm run build`, output `dist`. Set `VITE_API_URL` to the Render API URL.  

## Scripts

| Location | Command        | Purpose        |
|-----------|----------------|----------------|
| `backend` | `npm run dev`  | Nodemon API    |
| `backend` | `npm start`    | Production API |
| `backend` | `npm run seed:admin` | Seed default admin |
| `frontend`| `npm run dev`  | Vite dev       |
| `frontend`| `npm run build`| Production bundle |

## Security checklist

- Passwords hashed with **bcrypt**; hashes never returned in JSON (`toJSON` transform).  
- **express-validator** on inputs; Mongo queries use IDs / controlled filters.  
- **helmet**, **rate limiting**, and centralized **error handler** (no stack traces in production).  
- JWT secrets must be strong and unique per environment.
