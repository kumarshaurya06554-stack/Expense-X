# ExpenseX — Multi-Mode Full-Stack Personal & Business Expense Tracker

ExpenseX is a modern, responsive full-stack financial management application built with **React, Vite, CSS3/Tailwind CSS, Recharts** on the frontend and **Node.js, Express.js, JWT, and SQLite (`node:sqlite`)** on the backend. It adapts its dashboard KPIs, default categories, analytics labels, and spending insights to four selectable user modes: **Student**, **Gym Owner**, **Working Professional**, and **Company**.

---

## Problem Statement

Most expense trackers force every user into a single generic layout. A college student tracking pocket money and canteen meals, a gym owner monitoring trainer payroll and equipment purchases, a salaried professional managing monthly savings, and a company tracking operating overhead all monitor fundamentally different cash-flow metrics and categories. Switching between separate apps fragments financial visibility and makes budgeting inconsistent.

## Project Objectives

- Provide one unified, multi-mode financial platform tailored to individual and small-business workflows.
- Enforce strict per-user data isolation with JWT authentication, hashed passwords, and SQLite foreign-key constraints.
- Deliver real-time, database-backed analytics, monthly budget warnings, and CSV reporting without hardcoded figures.
- Maintain a clean MVC backend and modular React frontend ready for clone-and-run local development.

---

## Key Features

- **Secure Authentication & Protected Routes**: Registration, login, logout, persistent JWT sessions, `bcryptjs` password hashing, and route guards.
- **Multi-Mode Dashboard System**: Selectable during registration, first login (`/select-mode`), or anytime in **Settings** (`PUT /api/auth/mode`).
- **Transactions Management**: Full CRUD (add, edit, delete), debounced search, filters by type/category/date range, pagination, and CSV export.
- **Custom Categories**: Mode-specific starter categories seeded automatically, plus custom income/expense category creation with Lucide icons and accent colors, and safe delete protection when transactions reference a category.
- **Monthly Budgets & Warnings**: Category-level monthly spending limits with live progress bars, remaining allowance, and approaching (`>= 80%`) / exceeded (`>= 100%`) alerts.
- **Analytics & Reports**: Interactive Recharts bar, pie, and area trend charts backed by SQLite aggregations, plus monthly CSV report export.
- **Smart Spending Insights**: Dynamic insights computed from real transaction data, budget thresholds, and savings/profit margins.
- **Dark Mode & Multi-Currency Display**: Persistent Light/Dark theme toggle and display currency selector (`USD`, `INR`, `EUR`, `GBP`).
- **Production Hardening**: Sliding-window rate limiting on auth & API routes, HTTP security headers, strict production CORS, request timeouts, and React `ErrorBoundary`.

---

## Four Dashboard Modes

| Mode | Dashboard Summary Cards | Starter Income Categories | Starter Expense Categories |
| :--- | :--- | :--- | :--- |
| **1. Student** | Pocket Money, Total Expenses, Remaining Balance, Savings Goal | Pocket Money, Scholarship / Grant, Part-Time / Stipend | Food & Canteen, Books & Supplies, Hostel / Rent, Transportation, Entertainment |
| **2. Gym Owner** | Membership Revenue, Trainer Salaries, Equipment Expenses, Net Profit | Membership Revenue, Personal Training, Supplements & Merch | Trainer Salaries, Equipment Expenses, Facility Rent, Utilities & Maintenance, Marketing |
| **3. Working Professional** | Monthly Salary, Total Expenses, Monthly Savings, Remaining Balance | Monthly Salary, Freelance, Investments | Housing & Rent, Food & Groceries, Transportation, Utilities & Bills, Healthcare, Shopping |
| **4. Company** | Business Revenue, Employee Salaries, Operational Expenses, Net Profit | Business Revenue, Client Retainers, Consulting Income | Employee Salaries, Operational Expenses, Office Rent & Utilities, Software & Cloud, Travel & Client Ops |

---

## Technology Stack

**Frontend**
- React 18 & Vite 5
- React Router DOM v6 (with `React.lazy` route code splitting)
- CSS3 design tokens & responsive grid layouts + Tailwind CSS
- Recharts (Bar, Pie, and Area charts)
- Lucide React icons

**Backend & Database**
- Node.js (v22.5+ / v24+ with built-in `node:sqlite`)
- Express.js (MVC architecture)
- SQLite (`DatabaseSync` with `PRAGMA foreign_keys = ON` and WAL mode)
- `bcryptjs` (password hashing) & `jsonwebtoken` (`HS256` JWT auth)
- `cors` & `dotenv`

---

## Project Folder Structure

```text
ExpenseX/
├── backend/
│   ├── config/
│   │   └── database.js              # SQLite connection, WAL mode, schema & migrations
│   ├── controllers/
│   │   ├── analyticsController.js   # Dashboard & analytics handlers
│   │   ├── authController.js        # Register, login, profile, and mode switching
│   │   ├── budgetController.js      # Monthly budgets CRUD & usage calculations
│   │   ├── categoryController.js    # Categories CRUD & safe delete checks
│   │   └── transactionController.js # Transactions CRUD, search, filter & pagination
│   ├── database/
│   │   └── schema.sql               # SQLite tables, constraints & indexes
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification & req.user attachment
│   │   ├── errorMiddleware.js       # 404 & safe centralized error responses
│   │   └── securityMiddleware.js    # Security headers & sliding-window rate limiters
│   ├── routes/
│   │   ├── analyticsRoutes.js
│   │   ├── authRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── categoryRoutes.js
│   │   └── transactionRoutes.js
│   ├── services/
│   │   └── reportService.js         # Aggregated SQL queries for dashboard & analytics
│   ├── utils/
│   │   └── helpers.js               # Validators, AppError, and mode category presets
│   ├── .env.example
│   ├── package.json
│   └── server.js                    # Express entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/styles/           # variables.css, layout.css, components.css, pages.css
│   │   ├── components/              # Navbar, Sidebar, SummaryCard, TransactionForm, TransactionTable, ExpenseChart, ProtectedRoute, ErrorBoundary, etc.
│   │   ├── context/                 # AuthContext.jsx, FinanceContext.jsx
│   │   ├── hooks/                   # useDebounce.js, useTheme.js
│   │   ├── layouts/                 # DashboardLayout.jsx
│   │   ├── pages/                   # Login, Register, ModeSelection, Dashboard, Transactions, Analytics, Categories, Budgets, Settings
│   │   ├── services/                # api.js, authService.js, transactionService.js, categoryService.js, budgetService.js, analyticsService.js
│   │   ├── utils/                   # modeConfig.js, financeCalculations.js, csvExport.js, formatters.js, validators.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js v22.5+** (tested on **Node.js v24.21.0**, which provides built-in `node:sqlite`)
- **npm** (included with Node.js)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd ExpenseX
```

### 2. Environment Variable Setup

Create local `.env` files from the provided templates (never commit `.env` files):

**Backend (`backend/.env`)**
```bash
cd backend
cp .env.example .env
```
Update `JWT_SECRET` in `backend/.env` with a strong random secret string:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DB_PATH=./database/expensex.sqlite
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
```

**Frontend (`frontend/.env`)**
```bash
cd ../frontend
cp .env.example .env
```
Contents of `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies & Run

Start the **Backend** (Terminal 1):
```bash
cd backend
npm install
npm run dev
```
The Express server starts at `http://localhost:5000` and automatically initializes the SQLite schema (`backend/database/expensex.sqlite`).

Start the **Frontend** (Terminal 2):
```bash
cd frontend
npm install
npm run dev
```
The React + Vite app starts at `http://localhost:5173`.

To create a production build of the frontend:
```bash
cd frontend
npm run build
```

---

## API Overview

All private endpoints require `Authorization: Bearer <token>`.

| Group | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | API & SQLite status check |
| **Auth** | `POST /api/auth/register` | Register user (validates `user_mode`, hashes password, seeds categories) |
| **Auth** | `POST /api/auth/login` | Authenticate user and return JWT |
| **Auth** | `GET /api/auth/me` | Get authenticated user profile |
| **Auth** | `PUT /api/auth/me` | Update user name and email |
| **Auth** | `PUT /api/auth/mode` | Switch active `user_mode` & seed missing mode categories |
| **Transactions** | `GET /api/transactions` | List transactions with `search`, `type`, `category`, `startDate`, `endDate`, `page`, `limit` |
| **Transactions** | `POST /api/transactions` | Create income or expense transaction |
| **Transactions** | `GET /api/transactions/:id` | Get single user-owned transaction |
| **Transactions** | `PUT /api/transactions/:id` | Update user-owned transaction |
| **Transactions** | `DELETE /api/transactions/:id` | Delete user-owned transaction |
| **Categories** | `GET /api/categories` | List user categories (optional `?type=income\|expense`) |
| **Categories** | `POST /api/categories` | Create custom category |
| **Categories** | `PUT /api/categories/:id` | Update category name/type/icon/color |
| **Categories** | `DELETE /api/categories/:id` | Safely delete unused category (`409` if linked to transactions) |
| **Budgets** | `GET /api/budgets` | List monthly budgets with `spent`, `remaining`, `percentage`, and `status` |
| **Budgets** | `POST /api/budgets` | Create or update a monthly category budget |
| **Budgets** | `PUT /api/budgets/:id` | Update budget amount or period |
| **Budgets** | `DELETE /api/budgets/:id` | Delete budget |
| **Analytics** | `GET /api/dashboard/summary` | Totals, monthly savings, and mode-specific `modeMetrics` |
| **Analytics** | `GET /api/analytics/monthly` | Month-by-month income, expenses, and savings |
| **Analytics** | `GET /api/analytics/categories` | Category-wise spending totals |
| **Analytics** | `GET /api/analytics/income-expense` | Cumulative and monthly income vs. expense series |

---

## Database Information

ExpenseX uses SQLite (`backend/database/schema.sql`) with `PRAGMA foreign_keys = ON` and WAL journaling enabled in `backend/config/database.js`.

- **`users`**: `id`, `name`, `email` (`UNIQUE`), `password` (bcrypt hash), `user_mode`, `created_at`
- **`categories`**: `id`, `user_id` (FK → `users.id`), `name`, `type`, `icon`, `color`, `created_at`
- **`transactions`**: `id`, `user_id` (FK → `users.id`), `category_id` (FK → `categories.id`), `title`, `amount` (`> 0`), `type`, `description`, `date`, `created_at`
- **`budgets`**: `id`, `user_id` (FK → `users.id`), `category_id` (FK → `categories.id`), `amount` (`> 0`), `month` (`1–12`), `year` (`>= 2000`), `created_at`

Indexes are defined on `(user_id)`, `(user_id, date DESC)`, `(user_id, type, date)`, `(category_id)`, and `(user_id, category_id, year, month)`. Database files (`*.sqlite`, `*.sqlite-shm`, `*.sqlite-wal`) are excluded from Git via `.gitignore` so private user records are never committed.

---

## Screenshots Checklist

Capture and save the following screenshots (for example inside `docs/screenshots/`) before publishing your repository showcase:

- [ ] **Login & Registration**: `docs/screenshots/01-login-register.png` — Auth split screen showing mode selection on Register
- [ ] **Mode Selection**: `docs/screenshots/02-mode-selection.png` — First-login 4-mode selector view
- [ ] **Student Dashboard**: `docs/screenshots/03-student-dashboard.png` — Pocket Money, Total Expenses, Remaining Balance, Savings Goal
- [ ] **Gym Owner Dashboard**: `docs/screenshots/04-gym-owner-dashboard.png` — Membership Revenue, Trainer Salaries, Equipment Expenses, Net Profit
- [ ] **Working Professional Dashboard**: `docs/screenshots/05-professional-dashboard.png` — Monthly Salary, Total Expenses, Monthly Savings, Remaining Balance
- [ ] **Company Dashboard**: `docs/screenshots/06-company-dashboard.png` — Business Revenue, Employee Salaries, Operational Expenses, Net Profit
- [ ] **Transactions**: `docs/screenshots/07-transactions.png` — Search, filters, table rows, and CSV export
- [ ] **Analytics**: `docs/screenshots/08-analytics.png` — Recharts bar, pie, and trend charts + monthly table
- [ ] **Budgets**: `docs/screenshots/09-budgets.png` — Progress bars and approaching/exceeded warning alerts

---

## Future Improvements

- Persist user currency and theme preferences in the SQLite `users` table.
- Add an explicit `savings_goals` table so Student mode can track custom goal targets alongside net balance.
- Connect an SMTP mailer (e.g., Nodemailer) to complete password reset email delivery from the Forgot Password UI.
- Add Redis-backed rate limiting and automated database backups for multi-instance production deployments.
