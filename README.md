# 🌱 Krushi Seva — Digital AgriTech Platform

> Connecting farmers and traders with AI-powered crop intelligence.

**Krushi Seva** is a full-stack MERN web application built for Indian farmers and agricultural traders. It provides role-based dashboards, a crop marketplace, AI-powered crop disease detection and smart crop recommendation, in a simple, mobile-friendly interface available in English, Marathi and Hindi.

---

## 🚀 Live Demo

| Service  | URL |
|----------|-----|
| Frontend | [krushi-seva.vercel.app](https://krushi-seva.vercel.app) |
| Backend  | [krushi-seva-api.onrender.com](https://krushi-seva-api.onrender.com) |

---

## ✨ Features

### 👨‍🌾 For Farmers
- Register / log in with email + OTP verification, or social login (Google, Apple, Microsoft via Firebase Auth)
- Dashboard with quick access to all tools
- **List crops for sale** with photos stored on Cloudinary
- **View offers** from traders and accept or reject them (an offer is answered once, quantity is deducted on acceptance)
- **Sick Crop Detector**: upload a leaf photo and get an AI diagnosis (disease, confidence, solution, pesticide advice)
- **What to Grow**: AI crop recommendation from location, season, soil, irrigation and budget
- Edit profile, change phone number with OTP

### 🚚 For Traders
- Separate registration and login
- Browse available crops, make price offers, track offers (pending / accepted / rejected)
- Farmer contact details are revealed only after an offer is accepted

### 🛡️ For Admins (read-only)
- Hidden sign-in at `/admin/login` (not linked on the public site, no registration)
- Overview numbers, searchable list of farmers and traders, full user details with their crops and offers
- Lists of all crops and offers with status filters
- Sensitive IDs (ration card) are masked; password hashes and tokens are never sent
- Every "view user" is written to the server log as an audit trail

Create the admin account from the `backend` folder (asks for a password, hidden):

```bash
npm run create-admin -- you@example.com "Your Name"
```

Run the same command in Render's Shell tab to create the admin on the live database. Running it again for the same email resets that admin's password.

### 🤖 AI Features (via OpenRouter)
Crop disease detection (vision) and crop recommendation use free OpenRouter models, tried one after another so a busy model does not stop the feature. The model lists are in `backend/src/routes/detectRoutes.js` and `recommendRoutes.js`.

### 🔒 Security
JWT sessions that can be revoked, bcrypt password hashing, role checks on the server, input validation (zod), rate limiting, Helmet security headers, CORS allow-list, OTPs stored hashed.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Router v7, Axios, Lucide React, Google Translate widget |
| Backend | Node.js 20+, Express 5, MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs, Firebase (social login) |
| Email | Resend HTTP API (OTP and password reset) |
| AI | OpenRouter API (vision + text models) |
| Uploads | Multer (memory storage) + Cloudinary |
| Deployment | Vercel (frontend) · Render (backend) |

---

## 📁 Project Structure

```
Krushi-Seva/
├── frontend/                  # React + Vite app
│   ├── src/
│   │   ├── pages/             # Farmer pages, Trader/ and Admin/ folders
│   │   ├── components/        # ProtectedRoute, SocialLogin, GoogleTranslate...
│   │   └── lib/               # api.js (Axios), firebase.js, session.js
│   └── .env.example
│
└── backend/                   # Express REST API
    ├── src/
    │   ├── config/            # db, cors, cloudinary, firebaseAdmin, env checks
    │   ├── controllers/       # authController, cropController
    │   ├── middleware/        # requireAuth (+ roles), validation, rate limits, errors
    │   ├── models/            # User, Crop, Offer, OtpVerification
    │   ├── routes/            # auth, social auth, crops, offers, detect, recommend, user, admin
    │   └── server.js
    ├── scripts/createAdmin.js
    ├── tests/                 # API tests (no database needed)
    └── .env.example
```

---

## ⚙️ Getting Started

### Prerequisites
Node.js 20+, a MongoDB Atlas (or local MongoDB) database, a Cloudinary account, a Firebase project, an OpenRouter API key and a Resend API key.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run dev
```

Run the tests with `npm test`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env     # API URL + Firebase web config
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.

---

## 🌐 Deployment

**Frontend → Vercel**: set the root directory to `frontend` and add `VITE_API_BASE_URL=https://<your-render-url>/api` and the `VITE_FIREBASE_*` variables.

**Backend → Render**: set the root directory to `backend`, start command `node src/server.js`, and add every variable from `backend/.env.example` in Render's Environment tab. Set `CLIENT_URL` to your Vercel URL.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/otp/send`, `/api/auth/otp/verify` | Send / verify mobile OTP |
| POST | `/api/auth/register` | Farmer or trader registration |
| POST | `/api/auth/login` | Login (farmer, trader or admin) |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password` | Password reset by email |
| POST | `/api/auth/social-login` | Google / Apple / Microsoft login |
| GET / PATCH | `/api/user/me`, `/api/user/profile` | Own profile |
| GET | `/api/crops` | Market list (traders) |
| POST | `/api/crops` | List a crop (farmers) |
| GET | `/api/crops/farmer/:farmerId` | Farmer's own crops |
| DELETE | `/api/crops/:id` | Delete own crop |
| POST | `/api/offers` | Place an offer (traders) |
| GET | `/api/offers/farmer/:farmerId`, `/api/offers/trader` | Offers received / sent |
| PATCH | `/api/offers/:id` | Accept or reject (farmers) |
| POST | `/api/detect` | AI crop disease detection (image upload) |
| POST | `/api/recommend` | AI crop recommendation |
| GET | `/api/admin/stats`, `/users`, `/users/:id`, `/crops`, `/offers` | Admin, read-only |

---

## 📄 License and Copyright

Copyright © 2026 Ranjeet Dharmendra Shinde. All rights reserved.

Krushi Seva is **proprietary software**. The code may be viewed for personal, non-commercial evaluation, but it may not be copied, modified, deployed or distributed without written permission. See [LICENSE](LICENSE). Third-party components and images are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

## 👨‍💻 Developer

**Ranjeet Shinde** — Full Stack Developer  
B.Tech Computer Science, Pimpri Chinchwad University, Pune  
[GitHub](https://github.com/Ranjeet6639) · [LinkedIn](https://www.linkedin.com/in/ranjeet-shinde-411244288/)
