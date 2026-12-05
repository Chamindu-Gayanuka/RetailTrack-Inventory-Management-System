# Deploy RetailTrack Backend on Vercel (Simple Step-by-Step Guide)

The frontend is already on Vercel. This guide deploys the **backend** (the API) on Vercel too,
as a separate project.

## What the backend needs (before you start)

The backend is a Node.js + Express API. It talks to **Supabase** (your database).
So you need 3 things ready:

1. **A Supabase project** running with the database tables created (run `backend/database/schema.sql` in your Supabase
   SQL editor once).
2. **The Supabase credentials**:
    - `SUPABASE_URL` - found in Supabase dashboard → **Settings → API** (Project URL).
    - `SUPABASE_SERVICE_ROLE_KEY` - same page (Project API keys → `service_role` key).
      This key is **server-only**. Never put it in the frontend.
3. **A JWT secret** - a random string of at least 32 characters.

## Step 1 - Prepare the Supabase database

1. Open your Supabase project dashboard.
2. Go to **SQL Editor** → **New query**.
3. Paste the contents of `backend/database/schema.sql` and run it. (This creates all tables: users, products, sales,
   etc.)
4. Optionally seed demo data with `backend/database/seed.sql`.

## Step 2 - Generate your JWT secret

Use any random generator. In a terminal:

```bash
openssl rand -hex 32
```

Copy that string. It is your `JWT_SECRET`.

## Step 3 - Create a new Vercel project for the backend

**Important:** Do NOT reuse the frontend project. Create a **separate** Vercel project for the backend.

1. Go to [vercel.com](https://vercel.com) and sign in.
2. Click **Add New → Project**.
3. Import the GitHub repository:
   `https://github.com/Chamindu-Gayanuka/RetailTrack-Inventory-Management-System`
4. **Set the Root Directory to `backend`** (this is the key step - the repo has
   `frontend/` and `backend/` folders; you only want to deploy `backend`).
5. Framework preset: **Node.js** (Vercel auto-detects it).
6. Click **Deploy**.

Vercel will:

- Run `npm install` (or `npm ci`) automatically - no build step needed for this backend.
- Start the server with `npm run start` (which runs `node src/server.js`).
- Give the app a URL like `https://retailtrack-backend-xxxxx.vercel.app`.

## Step 4 - Add environment variables (the important part)

In the new backend project, go to **Settings → Environment Variables** and add these:

### Required (the app will not start without them)

| Variable                    | Value                                                           |
|-----------------------------|-----------------------------------------------------------------|
| `SUPABASE_URL`              | Your Supabase Project URL (e.g. `https://xxxxxxxx.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase `service_role` key                                |
| `JWT_SECRET`                | The 64-character string you generated in Step 2                 |
| `ADMIN_EMAIL`               | Admin login email, e.g. `admin@example.com`                     |
| `ADMIN_PASSWORD`            | A strong password (8+ characters), e.g. `ChangeMe123!`          |
| `ADMIN_NAME`                | `RetailTrack Administrator`                                     |

> The backend creates this first administrator automatically on first start - **only if
> no admin exists**. It never resets an existing admin. You can safely remove
> `ADMIN_PASSWORD` after the first successful start if you want.

### Strongly recommended

| Variable       | Value                                                                    |
|----------------|--------------------------------------------------------------------------|
| `FRONTEND_URL` | Your frontend Vercel URL, e.g. `https://retailtrack-frontend.vercel.app` |
| `TRUST_PROXY`  | `1`                                                                      |

- `FRONTEND_URL` controls **CORS** - only this frontend URL is allowed to call the API.
  If you also use `http://localhost:5173` in development, use a comma-separated list:
  `https://retailtrack-frontend.vercel.app,http://localhost:5173`
- `TRUST_PROXY=1` tells the backend it sits behind Vercel's proxy, so rate limiting
  sees real visitor IPs.

### Optional (only if you use these features)

- **Email / OTP** (password reset, email verification): set `SMTP_HOST`, `SMTP_PORT`,
  `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`.
- **Product images on Cloudinary**: set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
  `CLOUDINARY_API_SECRET`.

Vercel automatically sets `NODE_ENV=production` and assigns a `PORT` - no need to set those.

## Step 5 - Deploy

1. Go to the **Deployments** tab and click **Redeploy** (or just wait - if you changed
   nothing, the first deploy is already done).
2. Wait until the build finishes and the deployment is **Ready**.
3. Copy the deployment URL (e.g. `https://retailtrack-backend-xxxxx.vercel.app`).

## Step 6 - Point the frontend at the new backend URL

The frontend bakes the API URL in at build time via `VITE_API_URL`. Without this step,
the frontend will still try to call the old address.

1. Go to your **frontend** Vercel project → **Settings → Environment Variables**.
2. Add/update: `VITE_API_URL` = `https://retailtrack-backend-xxxxx.vercel.app/api`
   (**don't forget the `/api`** - the backend serves everything under `/api`).
3. Go to **Deployments** → **Redeploy** the frontend so it rebuilds with the new URL.

## Step 7 - Test

1. Open your backend URL in a browser:
   `https://retailtrack-backend-xxxxx.vercel.app/api/health` (or any `/api` route) -
   you should get a JSON response, not a "404 page not found" HTML page.
2. Open your frontend URL and log in with the admin email/password you set.
3. Or test the API directly with Postman (the repo includes `postman-collection.json`).

## Common problems and fixes

- **Deployment fails with "Invalid environment configuration"** → you missed a required
  variable (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`). Check the Env
  Variables page.
- **CORS error in the browser** → the frontend URL isn't in `FRONTEND_URL`. Add the exact
  frontend URL (with `https://`, no trailing slash).
- **"No administrator exists" in the logs** → set `ADMIN_EMAIL` / `ADMIN_PASSWORD` /
  `ADMIN_NAME` and redeploy.
- **Login works but data is missing** → you forgot to run `backend/database/schema.sql`
  in your Supabase SQL editor.
- **Can't log in at all** → the frontend is still using the old `VITE_API_URL`. Redeploy
  the frontend after setting the new URL.
- **Slow / timeout on long requests** → Vercel's free (Hobby) plan has limits on how long
  one request can run. For a normal CRUD API this is fine; if you need heavy reports,
  consider the Pro plan.
