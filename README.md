# RetailTrack - Inventory Management System

RetailTrack is an **Inventory Management System** for small retail shops (built for the *Ape Kade* store). It manages
products, stock, sales, returns, purchase orders and reports, with separate access for **Administrators, Inventory Staff
and Cashiers**.

<p align="center">
  <img src="/docs/RetailTrack%20Login%20to%20Dashboard.gif" alt="RetailTrack System Architecture" width="100%" />
</p>

## 🌐 Live Deployment

| Part           | Where it runs               | Link                                                                                                                                         |
|----------------|-----------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| 🖥️ Frontend    | Vercel                      | Configure a separate Vercel project with root directory `frontend`                                                                           |
| ⚙️ Backend API | Vercel serverless functions | https://retail-track-inventory-management-s-pi.vercel.app/api - health: https://retail-track-inventory-management-s-pi.vercel.app/api/health |
| 🗄️ Database    | Supabase cloud              | Private. Only the backend can reach it                                                                                                       |

* The backend is deployed as a Vercel serverless function. The default backend URL redirects to `/api`, while
  `/api/health`
  checks the API and `/api/health/db` checks the Supabase connection.
* The frontend reads the API address from `VITE_API_URL` **when it is built**. Set
  `VITE_API_URL=https://retail-track-inventory-management-s-pi.vercel.app/api` in the frontend Vercel project and
  redeploy after changing it.
* Product and profile images are sent as data URLs in normal JSON requests. With Cloudinary configured, products are
  stored under `retailtrack/products` and profile avatars under `retailtrack/avatars`; replacing or deleting an image
  removes the old Cloudinary asset. Without Cloudinary, small images use the database fallback. See
  `docs/SUPABASE_DATAGRIP_SETUP.md` and the manual testing guide.
* A complete deployment guide with every setting, a status table, backup advice and troubleshooting is in [
  `backend/docs/RetailTrack-System-Full-Report.pdf`](backend/docs/RetailTrack-System-Full-Report.pdf) (section 12).

## 🚀 Features

* 🔐 Role-based access control, enforced in the backend (not only hidden in the UI)
* 📦 Products with SKU, category, selling and cost price, images, minimum stock and activate/deactivate
* ✨ Categories with colours and descriptions
* 🔄 Inventory: add stock, adjust with a reason, full stock history, low-stock and out-of-stock alerts
* 📤 Sales: completed or pending orders, automatic stock deduction, overselling prevention, cancel pending orders
* 🧾 Receipts with barcode (80 mm, A5, A4), print and PDF; CSV and PDF exports of sales, inventory, returns and reports
* ↩️ Customer returns with quantity limits and automatic restocking
* 🛒 Purchase orders raised from low-stock alerts, downloadable as PDF
* 📈 Dashboard shaped by role, with period filters (daily to all time)
* 💰 Reports: sales analytics, inventory valuation, fast / slow / non-moving products, and gross profit & loss (Admin
  only)
* 👥 Users and profiles, email verification and password recovery with one-time codes
* ⚙️ Store settings, JSON backup export and restore
* 🔎 Global search, notification bell with stock alerts, dark mode

## 👤 User Roles

| Capability                                  | Administrator | Inventory Staff |       Cashier       |
|---------------------------------------------|:-------------:|:---------------:|:-------------------:|
| Dashboard                                   |      yes      |       yes       |         yes         |
| View products                               |      yes      |       yes       | yes (no cost price) |
| Create / edit / (de)activate products       |      yes      |       yes       |         no          |
| Delete products, manage categories          |      yes      |       no        |         no          |
| Inventory: restock, adjust, history, alerts |      yes      |       yes       |         no          |
| Create, complete, cancel sales              |      yes      | no (read-only)  |         yes         |
| View sales                                  |      all      |       all       |      own sales      |
| Process customer returns                    |      yes      |       yes       |         yes         |
| Purchase orders                             |      yes      |       yes       |         no          |
| Inventory and movement reports              |      yes      |       yes       |         no          |
| Sales and profit & loss reports             |      yes      |       no        |         no          |
| Users, store settings, backup / restore     |      yes      |       no        |         no          |
| Own profile and password                    |      yes      |       yes       |         yes         |

## 📊 System Architecture

<p align="center">
  <img src="/docs/RetailTrack%20System%20Architecture.gif" alt="RetailTrack System Architecture" width="100%" />
</p>

#### Example Activity Flow

**Example flow:** an administrator registers a new inventory staff account, which the backend validates, saves in the database, and emails a temporary password via SMTP. When the staff member signs in with that temporary password, the frontend forces a password change and then requires email verification using a 6-digit OTP sent via SMTP. Once verified, the staff member opens the inventory page and adds stock, which the backend validates and updates atomically in the database while recording the stock movement history and refreshing low-stock alerts in the dashboard.

<p align="center">
  <img src="docs/RetailTrack%20Activity%20Process.gif" alt="RetailTrack Activity & Security Process Flow" width="100%" />
</p>


## 🛠️ Technology Stack

| Technology                       | Purpose                                                      |
|----------------------------------|--------------------------------------------------------------|
| React 19, Vite                   | Frontend (plain CSS, `lucide-react` icons, `jspdf` for PDFs) |
| Node.js 20+, Express 5           | REST API                                                     |
| Supabase / PostgreSQL            | Database                                                     |
| zod                              | Request validation                                           |
| JWT, bcryptjs                    | Authentication and password hashing                          |
| helmet, cors, express-rate-limit | Security headers, origin allow-list, rate limiting           |
| Cloudinary, Nodemailer           | Optional image hosting and email                             |
| `node:test`, Postman / newman    | Backend tests and API collection                             |
| Docker, Supabase CLI             | Local Supabase for development and testing                   |
| Vercel                           | Hosting for the frontend and serverless API                  |

## 📁 Project Structure

```text
RetailTrack-Inventory-Management-System/
├── frontend/                 React application (Vite)
│   ├── src/
│   │   ├── api/              API client and data adapters
│   │   ├── components/       Layout, receipts, modals, inputs
│   │   ├── pages/            Dashboard, Products, Inventory, Sales, Reports...
│   │   ├── utils/            PDF, CSV, periods, backup helpers
│   │   └── ServerStoreContext.jsx   App state loaded from and saved to the API
│   ├── public/
│   ├── vercel.json           Sends every frontend address to index.html
│   └── .env.example          VITE_API_URL
├── backend/
│   ├── database/
│   │   ├── schema.sql        Tables, atomic functions, reports, RLS (safe to re-run)
│   │   └── seed.sql          3 non-admin demo users, catalogue, sales, returns, stock history and purchase orders
│   ├── api/                  Vercel serverless entry point for the backend
│   ├── vercel.json           Vercel backend routing for /api
│   ├── supabase/             Local Supabase (Docker) configuration and migration
│   ├── src/
│   │   ├── config/           Environment and Supabase client
│   │   ├── controllers/
│   │   ├── middleware/       Auth, roles, errors, rate limits
│   │   ├── routes/
│   │   ├── services/         Business logic
│   │   ├── utils/
│   │   └── validators/       zod schemas
│   ├── tests/                63 automated tests
│   ├── postman/              Postman collection and environment
│   ├── docs/                 API, Supabase setup, SRS traceability, full report PDF
│   └── .env.example
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

* Node.js 20 or newer and npm
* Git
* A free [Supabase](https://supabase.com) project, **or** Docker to run Supabase locally

### 1. Clone

```bash
git clone https://github.com/Chamindu-Gayanuka/RetailTrack-Inventory-Management-System.git
cd RetailTrack-Inventory-Management-System
```

### 2. Database

**Option A: local Supabase in Docker (no account needed)**

```bash
cd backend
npx supabase start          # first run downloads the images; applies schema.sql and seed.sql
```

It prints the API URL (normally `http://127.0.0.1:54321`) and keys. Use the API URL as `SUPABASE_URL`, and the secret /
`service_role` key as `SUPABASE_SERVICE_ROLE_KEY`. Studio (a web table browser) is at `http://127.0.0.1:54323`.
From `backend`, run `npm run db:seed` to reset the local database and configure the administrator from `backend/.env`.
This uses `npx` internally, so Windows does not need a globally installed Supabase CLI. Direct `npx supabase db reset`
only runs the SQL seed and does not apply the `.env` administrator values.

**Option B: a Supabase cloud project**

1. In the Supabase **SQL Editor** run [`backend/database/schema.sql`](backend/database/schema.sql), then [
   `backend/database/seed.sql`](backend/database/seed.sql). Both can be run again safely.
2. In **Project Settings -> API Keys** copy the project URL and the **secret** key (`sb_secret_...`), or the
   `service_role` key on the legacy tab. Never use the publishable / `anon` key, never put the secret key in the
   frontend, and never commit it.

### 3. Backend

```bash
cd backend
npm install --ignore-scripts
cp .env.example .env        # then edit .env
npm run dev
```

Set at least these in `backend/.env`:

| Variable                                      | Meaning                                                                                 |
|-----------------------------------------------|-----------------------------------------------------------------------------------------|
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`   | From step 2 (`SUPABASE_URL` is the project address, not `/rest/v1/`)                    |
| `JWT_SECRET`                                  | A random string of 32+ characters                                                       |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first administrator, created on first start if none exists (password 8+ characters) |
| `FRONTEND_URL`                                | Allowed browser origin(s), comma separated. Default `http://localhost:5173`             |
| `TRUST_PROXY`                                 | `1` when running behind Vercel's proxy                                                  |

`SMTP_*` (one-time-code emails) and `CLOUDINARY_*` (image hosting) are optional for starting the API. Configure SMTP
before testing email verification, password recovery and new-user emails. Configure all `CLOUDINARY_*` variables before
using the frontend product-image upload; images are stored in Cloudinary when configured and use the database fallback
when it is not.

The API listens on `http://localhost:5000/api`. Check it with `GET /api/health`.

```bash
npm test      # 63 tests, no database or network needed
```

### 4. Frontend

The frontend talks only to the backend API; all data lives in the database.

```bash
cd frontend
npm install --ignore-scripts
npm run dev           # http://localhost:5173
```

* The API address comes from `VITE_API_URL` (see `frontend/.env.example`); it defaults to `http://localhost:5000/api`.
* The backend must be running, and `FRONTEND_URL` in `backend/.env` must include `http://localhost:5173` (it does by
  default).
* Sign in with the administrator created from `ADMIN_*` in `backend/.env`. That administrator can then create the
  cashier and inventory-staff accounts on the **Users** page; each new user is emailed a temporary password (printed in
  the backend console while SMTP is not configured).
* `npm run dev` starts Vite directly with no generated initialization step.

## ☁️ Deployment

The live system uses Vercel for the frontend and backend, and Supabase for PostgreSQL. The full step-by-step guide is in
[`backend/docs/RetailTrack-System-Full-Report-Updated.docx`](backend/docs/RetailTrack-System-Full-Report-Updated.docx).
In short:

1. **Database (Supabase cloud).** Create a project and apply the latest schema/migration in the SQL Editor. Run the
   generated seed SQL separately when demo data is required. Keep the Supabase service-role key server-side only.
2. **Backend (Vercel serverless project).** Connect the repository and set:

   ```text
   Root Directory: backend
   Framework Preset: Other
   Build Command: empty
   Output Directory: empty
   ```

   The backend uses `backend/vercel.json` and `backend/api/index.js`. Configure these environment variables in Vercel:

   | Variable                                      | Value                                                        |
   |-----------------------------------------------|--------------------------------------------------------------|
   | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`   | From the Supabase project; service-role key is secret        |
   | `JWT_SECRET`                                  | Random value with at least 32 characters                     |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Initial administrator configuration                          |
   | `FRONTEND_URL`                                | Exact deployed frontend origin                               |
   | `NODE_ENV`                                    | `production`                                                 |
   | `TRUST_PROXY`                                 | `1`                                                          |
   | `SMTP_*`                                      | Optional, required for real verification and recovery emails |

   Verify the deployment with:

   ```text
   https://retail-track-inventory-management-s-pi.vercel.app/api
   https://retail-track-inventory-management-s-pi.vercel.app/api/health
   https://retail-track-inventory-management-s-pi.vercel.app/api/health/db
   ```

3. **Frontend (separate Vercel project).** Use the same repository with:

   ```text
   Root Directory: frontend
   Framework Preset: Vite
   Build Command: npm run build
   Output Directory: dist
   ```

   Add this build-time environment variable and redeploy after changing it:

   ```text
   VITE_API_URL=https://retail-track-inventory-management-s-pi.vercel.app/api
   ```

4. **Check.** Open the frontend, sign in with a configured account, and confirm browser requests use the backend Vercel
   URL. Database schema changes and seed data do not deploy automatically; apply SQL to Supabase manually. Take a JSON
   backup first when changing an existing database.

Code changes deploy automatically on push after each Vercel project is connected to the repository. Environment-variable
changes require a new deployment because Vite embeds `VITE_API_URL` during the frontend build.

> ⚠️ Never run the Postman collection against the live system. It creates test data, changes the administrator's
> password and performs a full restore. Run it only against a local or throw-away database.

## 🧪 Testing

| Layer                                  | What it covers                                                                                                                         |
|----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------|
| `npm test` (backend)                   | 63 automated tests: roles, validation, atomic stock logic, reports, backup and restore                                                 |
| [Postman collection](backend/postman/) | 64 requests across every endpoint group for all three roles; run with `newman`. Passes against a local Supabase, repeatably            |
| Browser walkthrough                    | Every page and flow of the three roles was exercised against a real backend and database, including exports compared with the database |

Details and results are in the [full report](backend/docs/RetailTrack-System-Full-Report.pdf).

## 🔌 API Overview

Full documentation lives in [
`backend/README.md`](backend/README.md): [Supabase setup guide](backend/docs/SUPABASE.md), [API reference](backend/docs/API.md), [SRS traceability](backend/docs/TRACEABILITY.md)
and a [Postman collection](backend/postman/).

Additional integration and operations guides:

- [Supabase and JetBrains DataGrip setup](docs/SUPABASE_DATAGRIP_SETUP.md)
- [Postman collection](postman-collection.json)

All routes are under `/api`. Responses are `{ "success": true, "data": ... }` or
`{ "success": false, "message": "...", "errors": { "field": ["..."] } }`. Send the token from `POST /auth/login` as
`Authorization: Bearer <token>`.

| Area                  | Main endpoints                                                                                                                                                                                |
|-----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Health                | `GET /api`, `GET /api/health`, `GET /api/health/db`                                                                                                                                           |
| Auth                  | `POST /auth/login`, `GET /auth/me`, `POST /auth/change-password`, `POST /auth/forgot-password`, `/auth/verify-reset-otp`, `/auth/reset-password`, `/auth/email-verification/send`, `/confirm` |
| Users                 | `GET/PATCH /users/me`; admin: `GET/POST /users`, `PATCH /users/:id`, `PATCH /users/:id/status`                                                                                                |
| Categories            | `GET/POST /categories`, `PATCH/DELETE /categories/:id`                                                                                                                                        |
| Products              | `GET/POST /products`, `GET /products/next-sku`, `GET/PATCH/DELETE /products/:id`, `PATCH /products/:id/status`                                                                                |
| Inventory             | `GET /inventory/summary`, `/alerts`, `/transactions`; `POST /inventory/restock`, `/adjustments`                                                                                               |
| Sales                 | `GET/POST /sales`, `GET /sales/:id`, `POST /sales/:id/complete`, `/cancel`                                                                                                                    |
| Returns               | `GET/POST /returns`, `GET /returns/eligible-sales`, `GET /returns/:id`                                                                                                                        |
| Dashboard and reports | `GET /dashboard`; `GET /reports/sales`, `/profit`, `/inventory`, `/movement`                                                                                                                  |
| Purchase orders       | `GET/POST /purchase-orders`, `GET /purchase-orders/:id`                                                                                                                                       |
| Settings              | `GET /settings/public` (no sign-in), `GET/PATCH /settings`                                                                                                                                    |
| Backup                | `GET /backup/export`; `POST /backup/import` (validate first, then replace)                                                                                                                    |

### 💾 Backup and Restore

`GET /backup/export` downloads everything the business owns as JSON. It never contains password hashes.
`POST /backup/import` first checks the file (`"mode": "validate"`, the default) and reports what would change; replacing
all data (`"mode": "replace"`) additionally requires your password and the phrase `REPLACE ALL DATA`, and happens in one
database transaction, so a failed restore changes nothing. User accounts are never deleted; accounts that exist only in
the backup are added without a password and must use "Forgot password". Backups made by the earlier browser-only demo
(format versions 1 and 2) can be imported too.

## 🔄 Development Workflow

```text
Create branch -> Develop -> Test (npm test) -> Commit -> Push -> Pull request -> Review -> Merge
```

## 📌 Project Status

Last updated: 18 November 2026.

| Area                                   | Status                                                                                  |
|----------------------------------------|-----------------------------------------------------------------------------------------|
| ✅ Backend API                         | Deployed on Vercel serverless functions; `/api/health` and `/api/health/db` are working |
| ✅ Database                            | Cloud Supabase project connected with schema, security and seed data                    |
| ✅ Frontend                            | Deploy separately on Vercel with the backend URL in `VITE_API_URL`                      |
| 🔄 Live frontend                       | Redeploy the frontend Vercel project after setting `VITE_API_URL`                       |
| 🔄 Backup restore on the live database | The `import_backup` function still has to be applied to the cloud database              |
| 🔄 Email                               | Configure SMTP on the live API so recovery codes and new-user emails are delivered      |
| 📝 Next                                | Continue improving the dashboard and reports using the existing API endpoints           |

## 👥 Development Team

* **Chamindu Gayanuka Dharmasiri** - Frontend Developer & Project Manager
* **Sandun Madushan** - QA Engineer & Documentation
* **Chathuranga Sampath** - Business Analyst & UI/UX Designer
* **Dilwan Thennakoon** - Backend Developer & Database Administrator

## 📄 License

Licensed under the MIT License. See the [LICENSE](LICENSE) file.

---
<p style="text-align: center;">
🌟 RetailTrack Inventory Management System<br>
✨ Develop. Manage. Succeed. ✨ <br>
🚀 Built with the power of React, Node.js, and Supabase. <br>
</p>