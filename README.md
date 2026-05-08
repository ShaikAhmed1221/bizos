# BizOS — Business Management Platform

A full-stack MERN application for small-scale industries to manage employees, attendance, stock, billing, and invoices — with owner-only access.

---

## Tech Stack

| Layer    | Technology                                                |
| -------- | --------------------------------------------------------- |
| Frontend | React 18, Vite, React Router v6, Recharts, TanStack Query |
| Backend  | Node.js, Express.js                                       |
| Database | MongoDB + Mongoose                                        |
| Auth     | JWT (owner-only, role-based)                              |
| PDF      | Puppeteer                                                 |
| Email    | Nodemailer (Gmail)                                        |

---

## Project Structure

```
bizos/
├── backend/          Node.js + Express API
├── frontend/         React + Vite SPA
└── package.json      Root scripts to run both
```

---

## Setup Instructions

### 1. Clone & Install

```bash
# Install root dev dependencies
npm install

# Install backend + frontend dependencies
npm run install:all
```

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/bizos
JWT_SECRET=your_very_secret_key_here
JWT_EXPIRES_IN=24h
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

> For Gmail, use an **App Password** (not your regular password).  
> Go to: Google Account → Security → 2-Step Verification → App Passwords

### 3. Start MongoDB

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) — just update MONGO_URI in .env
```

### 4. Register the Owner (One-Time Setup)

```bash
# Run this once to create the owner account
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Your Name",
    "email": "owner@business.com",
    "password": "yourpassword",
    "businessName": "Your Business Name",
    "gstNumber": "22AAAAA0000A1Z5"
  }'
```

> After this, the register endpoint will reject further registrations — only one owner is allowed.

### 5. Run the Application

```bash
# From root directory — runs both backend and frontend simultaneously
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:5173

---

## Owner-Only Access

Every API route (except `/api/auth/login` and `/api/auth/register`) is protected by `authMiddleware.js`.

- All requests must include: `Authorization: Bearer <token>`
- Token must decode to `role: "owner"`
- If token is missing, expired, or role is wrong → `401 Unauthorized`

On the frontend, `ProtectedRoute.jsx` guards all pages and redirects to `/login` if the token is absent or expired.

---

## API Endpoints

### Auth

| Method | Route                     | Description            |
| ------ | ------------------------- | ---------------------- |
| POST   | /api/auth/register        | Create owner (once)    |
| POST   | /api/auth/login           | Login → returns JWT    |
| GET    | /api/auth/me              | Get current owner info |
| PUT    | /api/auth/profile         | Update profile         |
| PUT    | /api/auth/change-password | Change password        |

### Employees

| Method | Route              | Description        |
| ------ | ------------------ | ------------------ |
| GET    | /api/employees     | List all employees |
| POST   | /api/employees     | Create employee    |
| GET    | /api/employees/:id | Get one employee   |
| PUT    | /api/employees/:id | Update employee    |
| DELETE | /api/employees/:id | Terminate employee |

### Attendance

| Method | Route                        | Description             |
| ------ | ---------------------------- | ----------------------- |
| POST   | /api/attendance/mark         | Mark single attendance  |
| POST   | /api/attendance/bulk         | Bulk mark attendance    |
| GET    | /api/attendance/today        | Today's attendance list |
| GET    | /api/attendance/report       | Monthly report          |
| GET    | /api/attendance/employee/:id | Employee's attendance   |

### Stock

| Method | Route                | Description        |
| ------ | -------------------- | ------------------ |
| GET    | /api/stock           | List all products  |
| POST   | /api/stock           | Add product        |
| PUT    | /api/stock/:id       | Update product     |
| DELETE | /api/stock/:id       | Delete product     |
| POST   | /api/stock/in        | Stock in movement  |
| POST   | /api/stock/out       | Stock out movement |
| GET    | /api/stock/low-alert | Low stock products |
| GET    | /api/stock/movements | Movement history   |

### Billing

| Method | Route                    | Description     |
| ------ | ------------------------ | --------------- |
| GET    | /api/billing             | List all bills  |
| POST   | /api/billing             | Create bill     |
| PATCH  | /api/billing/:id/payment | Record payment  |
| DELETE | /api/billing/:id         | Delete bill     |
| GET    | /api/billing/summary     | Revenue summary |

### Invoices

| Method | Route                       | Description       |
| ------ | --------------------------- | ----------------- |
| GET    | /api/invoices               | List all invoices |
| POST   | /api/invoices               | Create invoice    |
| PUT    | /api/invoices/:id           | Update invoice    |
| DELETE | /api/invoices/:id           | Delete invoice    |
| GET    | /api/invoices/:id/pdf       | Download PDF      |
| POST   | /api/invoices/:id/send      | Email invoice     |
| PATCH  | /api/invoices/:id/mark-paid | Mark as paid      |

### Dashboard

| Method | Route                        | Description     |
| ------ | ---------------------------- | --------------- |
| GET    | /api/dashboard/summary       | KPI summary     |
| GET    | /api/dashboard/revenue-chart | 6-month revenue |

---

## Features

- ✅ Owner-only secure login (JWT + role check)
- ✅ Employee management with full profiles
- ✅ Daily attendance marking with bulk update
- ✅ Monthly attendance reports
- ✅ Stock and inventory with in/out tracking
- ✅ Low stock alerts and movement log
- ✅ Customer billing with payment tracking
- ✅ Invoice and quotation generation
- ✅ PDF invoice download and email sending
- ✅ Dashboard with revenue charts
- ✅ Reports and analytics page
- ✅ CSV export for bills and attendance

---

## AI Features (Future)

- 🤖 AI chatbot to query business data in natural language
- 📈 Revenue and stock demand forecasting
- 🔍 Face recognition attendance
- 📊 Anomaly detection in expenses

---

## License

MIT — Free for personal and commercial use.
