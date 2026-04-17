# 🚀 User Management System (MERN)

Production-oriented **User Management System** built with the MERN stack, featuring **JWT authentication (access + refresh tokens)**, **Role-Based Access Control (RBAC)**, and a **modern admin dashboard UI**.

---

## 🌐 Live Demo

* Frontend: https://mern-stack-assessment-1.onrender.com/
* Backend API: https://mern-stack-assessment.onrender.com

---

## 🎥 Demo Video

https://drive.google.com/file/d/1EOfgkLSgHvm3Ygx9l_-lT_cwV1yfJP2y/view?usp=drive_link

---

## 🔑 Demo Credentials

* **Admin**: admin@example.com / Admin123!@#
* **Manager**: manager@example.com / Manager123
* **User**: user@example.com / User12345

---

## ✨ Features

* 🔐 Secure JWT Authentication (Access + Refresh Tokens)
* 👥 Role-Based Access Control (Admin, Manager, User)
* 🧑‍💼 Full User Management (CRUD + Soft Delete)
* 🔍 Search, Filter, and Pagination
* 📊 Audit Tracking (createdBy, updatedBy)
* 🎨 Modern Responsive UI (Dark Mode supported)
* ⚡ Optimized API with validation & security

---

## 🗂️ Repository Structure

* `backend/` — Express + MongoDB + Mongoose API
* `frontend/` — React (Vite) + Redux Toolkit SPA

---

## 🛠️ Tech Stack

### Frontend

* React (Vite)
* Redux Toolkit
* Tailwind CSS
* Radix UI / ShadCN Components
* Formik + Yup

### Backend

* Node.js + Express
* MongoDB + Mongoose
* JWT Authentication
* bcrypt

---

## ⚙️ Setup Instructions

### 1. Clone Repository

```bash
git clone https://github.com/your-username/your-repo.git
cd your-repo
```

---

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed:admin
npm run dev
```

API runs on: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## 🔐 Environment Variables

### Backend (.env)

```
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_ACCESS_SECRET=your_secret
JWT_REFRESH_SECRET=your_secret
COOKIE_SAME_SITE=none
COOKIE_SECURE=true
CLIENT_ORIGIN=http://localhost:5173
```

---

### Frontend (.env)

```
VITE_API_URL=http://localhost:5000/api
```

---

## 🔐 Authentication Flow

* **Access Token**:

  * Returned in login response
  * Stored in localStorage
  * Sent via Authorization header

* **Refresh Token**:

  * Stored in httpOnly cookie
  * Used in `/api/auth/refresh`
  * Automatically rotates

---

## 👥 Role-Based Access Control

| Role    | Permissions                                  |
| ------- | -------------------------------------------- |
| Admin   | Full user CRUD, role assignment, soft delete |
| Manager | View & update non-admin users                |
| User    | Manage own profile only                      |

---

## 🔗 API Endpoints

### Auth

* `POST /api/auth/login`
* `POST /api/auth/refresh`

### Users

* `GET /api/users`
* `POST /api/users`
* `GET /api/users/:id`
* `PUT /api/users/:id`
* `DELETE /api/users/:id`

### Profile

* `GET /api/profile`
* `PUT /api/profile`

---

## 🚀 Deployment

### Backend (Render)

* Root: `backend`
* Build: `npm install`
* Start: `npm start`
* Add environment variables from `.env`

---

### Frontend (Vercel)

* Root: `frontend`
* Build: `npm run build`
* Output: `dist`
* Set:

```
VITE_API_URL=https://your-backend-url/api

```

## 🛡️ Security Features

* Password hashing using bcrypt
* Input validation with express-validator
* Protected routes with JWT
* Secure cookies for refresh tokens
* Environment-based configuration
* Centralized error handling
* No sensitive data exposed in API

---

## 📜 Scripts

| Location | Command            | Description           |
| -------- | ------------------ | --------------------- |
| backend  | npm run dev        | Run backend (nodemon) |
| backend  | npm start          | Production server     |
| backend  | npm run seed:admin | Seed default admin    |
| frontend | npm run dev        | Run frontend          |
| frontend | npm run build      | Build frontend        |

---

## 👨‍💻 Author

Chowdari Santhosh Kumar

---
