# RetailTrack: beginner setup, connection, and testing guide

This guide explains the complete process from zero:

1. Create the required accounts and project.
2. Download RetailTrack.
3. Create the Supabase database.
4. Connect Supabase to JetBrains DataGrip.
5. Connect the backend through `.env`.
6. Connect the frontend through `.env`.
7. Start and test the application.
8. Create users and manually enter demo data.
9. Test each backend/frontend integration.

This guide supports both seeded demo data and manual demo data. The seed command is safe for development only and is
documented in Part 15. Critical stock email alerts use the configured store email when enabled in Settings; see
`email-template-critical-stock-sample.svg` for the visual sample.

---

# Part 1 - What you need

Install these tools first:

- Git
- Node.js 20 or newer
- npm, included with Node.js
- JetBrains DataGrip
- A web browser
- Postman, optional but recommended

You also need accounts for:

- GitHub, to download the repository
- Supabase, for the PostgreSQL database
- JetBrains, if required by your DataGrip license
- Cloudinary, optional for product images
- An SMTP provider, optional for real email verification and password recovery

Do not place passwords, Supabase secret keys, SMTP passwords, or Cloudinary secrets in Git.

---

# Part 2 - Download the project

Open PowerShell, Terminal, or a command prompt.

```bash
git clone https://github.com/Chamindu-Gayanuka/RetailTrack-Inventory-Management-System.git RetailTrack
cd RetailTrack
git switch main
git pull --ff-only origin main
```

Confirm that the project was downloaded:

```bash
git status
dir
```

On macOS/Linux use `ls` instead of `dir`.

The important folders are:

```text
backend/     Node.js and Express API
frontend/    React and Vite application
backend/database/schema.sql
backend/.env.example
frontend/.env.example
postman-collection.json
MANUAL_TESTING_GUIDE.md
```

---

# Part 3 - Create a new Supabase project

## 3.1 Create the account and project

1. Open https://supabase.com.
2. Create a Supabase account or sign in.
3. Create a new organization if Supabase asks for one.
4. Click **New project**.
5. Enter a project name, for example:

```text
retailtrack-development
```

6. Create a strong database password.
7. Save that password in a password manager.
8. Choose a region near the application deployment.
9. Wait until the project status says it is ready.

Use a separate project for development and manual testing. Do not use the production project while following this guide.

## 3.2 Copy the Supabase project URL

In Supabase:

1. Open **Project Settings**.
2. Open **API**.
3. Copy the **Project URL**.

It looks similar to:

```text
https://abcdefghijklmnop.supabase.co
```

## 3.3 Copy the backend secret key

In the same API settings page, copy the server-side secret/service-role key.

Depending on the Supabase dashboard version, it may be labelled **secret key** or **service_role key**.

This key is for the backend only. Never put it in:

- `frontend/.env`
- `VITE_*` variables
- React code
- Browser local storage
- Postman public collections
- GitHub
- DataGrip screenshots or shared files

---

# Part 4 - Create the database tables and functions

1. In Supabase, open **SQL Editor**.
2. Click **New query**.
3. In the local RetailTrack project, open:

```text
backend/database/schema.sql
```

4. Copy the entire file.
5. Paste it into the Supabase SQL Editor.
6. Click **Run**.
7. Wait for the query to finish successfully.
8. In Supabase, open **Table Editor** and confirm that these tables exist:

```text
users
categories
products
sales
sale_items
returns
return_items
inventory_transactions
purchase_orders
store_settings
otp_codes
```

The same SQL also creates the database functions used by the application.

If this is an existing project, `create table if not exists` does not add newly introduced columns. Run this one-time
upgrade in Supabase SQL Editor or DataGrip:

```sql
alter table public.users
    add column if not exists avatar_public_id text;
```

This preserves existing users and data. Restart the backend after running it.

```text
add_stock_atomic
adjust_stock_atomic
create_sale_atomic
complete_sale_atomic
cancel_sale_atomic
create_return_atomic
report_sales
report_movement
import_backup
```

To load the optional seeded demo catalogue and demo users instead of entering them manually, run the seed command
described in Part 16. The administrator uses `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `backend/.env`; the
other seeded accounts use the development password `password`. Change all development passwords before using a real
deployment.

---

# Part 5 - Connect Supabase to JetBrains DataGrip

DataGrip connects directly to the PostgreSQL database. The RetailTrack application connects through the backend API.

## 5.1 Find the database connection details

In Supabase:

1. Open **Project Settings**.
2. Open **Database**.
3. Find the **Connection info** or **Connection string** section.
4. Select the PostgreSQL connection details.
5. Prefer the **Session pooler** details if direct connections are blocked by your network.
6. Keep this page open while configuring DataGrip.

You need the exact values shown by Supabase:

```text
Host
Port
Database
User
Password
SSL mode
```

Do not guess the host or port.

## 5.2 Create the DataGrip data source

1. Open JetBrains DataGrip.
2. Select **File → New → Data Source → PostgreSQL**.
3. Enter the values shown by Supabase:

| DataGrip field | Supabase value                                          |
|----------------|---------------------------------------------------------|
| Host           | Database host                                           |
| Port           | Database port                                           |
| User           | Database username                                       |
| Password       | Project database password                               |
| Database       | Usually `postgres`, unless Supabase shows another value |
|

4. Open the **SSL** section.
5. Set SSL mode to `require` if Supabase requires encrypted connections.
6. Click **Test Connection**.
7. If the test succeeds, click **Apply** and **OK**.
8. Name the connection:

```text
RetailTrack Supabase Development
```

## 5.3 Check the database in DataGrip

Refresh the DataGrip database tree and open:

```text
postgres
└── schemas
    └── public
        ├── tables
        └── routines
```

Run these safe read-only queries:

```sql
select current_database(), current_user;

select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

select routine_name
from information_schema.routines
where routine_schema = 'public'
order by routine_name;
```

Do not edit stock, sales, returns, or inventory transaction rows directly in DataGrip. Use the RetailTrack API so
database transactions and audit history remain correct.

---

# Part 6 - Create the backend `.env` file

The backend `.env` file tells the API how to connect to Supabase.

## 6.1 Copy the example file

From the project root:

### PowerShell

```powershell
Copy-Item backend/.env.example backend/.env
```

### macOS/Linux

```bash
cp backend/.env.example backend/.env
```

## 6.2 Edit `backend/.env`

Open:

```text
backend/.env
```

Set these values:

```dotenv
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
TRUST_PROXY=0

SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=PASTE_YOUR_SERVER_ONLY_SUPABASE_SECRET_HERE

JWT_SECRET=replace_this_with_at_least_32_random_characters
JWT_EXPIRES_IN=8h
BCRYPT_SALT_ROUNDS=12

ADMIN_NAME='Demo Administrator'
ADMIN_EMAIL=admin.demo@example.com
ADMIN_PASSWORD=DemoAdmin123!
```

Replace:

- `SUPABASE_URL` with the Supabase Project URL.
- `SUPABASE_SERVICE_ROLE_KEY` with the Supabase server secret.
- `JWT_SECRET` with a random string of at least 32 characters.
- The administrator values with development-only test values.

For example:

```dotenv
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-real-secret-goes-here
JWT_SECRET=local-development-secret-change-this-123456789
```

Do not copy this example password into a real deployment.

## 6.3 Optional email configuration

Leave these empty for the first local test:

```dotenv
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM_NAME=RetailTrack
SMTP_FROM_EMAIL=
```

Without SMTP, development OTP behavior may be written to the backend console. Production email verification requires a
real SMTP configuration.

## 6.4 Optional Cloudinary configuration

Leave these empty if image testing will use the database fallback:

```dotenv
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

If all three are configured, images are uploaded to Cloudinary using this structure:

```text
retailtrack/
├── products/   product images
└── avatars/    user profile images
```

Replacing or deleting a product image or avatar also deletes the old Cloudinary asset. If the values are empty, resized
small images use the database fallback.

---

# Part 7 - Create the frontend `.env` file

The frontend `.env` file tells React where the backend API is located.

## 7.1 Copy the example file

### PowerShell

```powershell
Copy-Item frontend/.env.example frontend/.env
```

### macOS/Linux

```bash
cp frontend/.env.example frontend/.env
```

## 7.2 Edit `frontend/.env`

Set:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Important:

- Only public frontend values may use the `VITE_` prefix.
- Never put `SUPABASE_SERVICE_ROLE_KEY` in this file.
- Restart Vite after changing this file.

---

# Part 8 - Install dependencies and start the application

The security scan is complete for the updated `main` branch. These commands are now for the controlled local development
checkout.

## 8.1 Install backend dependencies

```bash
cd backend
npm ci --ignore-scripts
```

## 8.2 Install frontend dependencies

Open a second terminal:

```bash
cd RetailTrack/frontend
npm ci --ignore-scripts
```

## 8.3 Start the backend

In the backend terminal:

```bash
cd RetailTrack/backend
npm start
```

A successful startup should show an API listening on port 5000.

Open these URLs in a browser:

```text
http://localhost:5000/api/health
http://localhost:5000/api/health/db
```

The response should contain:

```json
{
  "success": true
}
```

If the backend stops with a configuration error, check `backend/.env` first.

## 8.4 Start the frontend

In the frontend terminal:

```bash
cd RetailTrack/frontend
npm run dev
```

Open:

```text
http://localhost:5173
```

The frontend must be opened through Vite, not by double-clicking `index.html`.

---

# Part 9 - Create the first application user

The first administrator is created automatically when the backend starts if no administrator exists.

The values come from:

```dotenv
ADMIN_NAME
ADMIN_EMAIL
ADMIN_PASSWORD
```

1. Open `http://localhost:5173`.
2. Sign in using the administrator email and password from `backend/.env`.
3. Confirm that the Dashboard opens.
4. Open **Settings/Profile**.
5. Change the initial administrator password.
6. Sign out.
7. Sign in again with the new password.

The application administrator is not the same thing as:

- your GitHub account
- your Supabase account
- your DataGrip account
- a PostgreSQL database user

They are separate accounts.

---

# Part 10 - Create application users manually

Sign in as the administrator.

Open **Users → Add User** and create:

| Name                 | Email                      | Role            |
|----------------------|----------------------------|-----------------|
| Demo Inventory Staff | inventory.demo@example.com | Inventory Staff |
| Demo Cashier         | cashier.demo@example.com   | Cashier         |

If SMTP is not configured, use the development email behavior shown by the backend. Do not use real people’s email
addresses for testing.

Confirm:

- Administrator can manage users.
- Inventory Staff can manage products and stock.
- Cashier can create sales.
- Cashier cannot access administrator or inventory-management screens.

---

# Part 11 - Enter demo data manually

You may either use the seeded catalogue from Part 15 or enter the following values manually.

## 11.1 Create categories

Open **Categories → Add Category** and create:

| Name       | Description                   |
|------------|-------------------------------|
| Stationery | Writing and school supplies   |
| Kitchen    | Kitchen and household items   |
| Cleaning   | Cleaning and hygiene products |

## 11.2 Create products

Open **Products → Add Product** and create:

| Product            | Category   | Selling price | Cost price | Minimum stock | Initial stock |
|--------------------|------------|--------------:|-----------:|--------------:|--------------:|
| Blue Ballpoint Pen | Stationery |           120 |         70 |            20 |            60 |
| A4 Drawing Book    | Stationery |           450 |        280 |            10 |             8 |
| Plastic Water Jug  | Kitchen    |          1800 |       1200 |             5 |             0 |
| Floor Mop          | Cleaning   |          1450 |        900 |             6 |             3 |

When creating each product:

1. Select a category.
2. Confirm the next SKU suggestion appears.
3. Keep the suggestion or enter a unique SKU.
4. Save the product.
5. Confirm it appears in the product list.

For one product, select a small JPG, PNG, or WebP image and confirm the image appears after saving.