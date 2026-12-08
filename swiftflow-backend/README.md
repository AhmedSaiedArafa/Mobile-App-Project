# SwiftFlow Backend

Node.js + Express + Supabase backend for the SwiftFlow mobile app (InstaPay-style money transfer & bill payment for Egypt).

## Prerequisites

- Node.js 18+ (LTS recommended)
- A [Supabase](https://supabase.com) project (free tier works)

## Setup on Windows

### 1. Install dependencies

```bash
cd swiftflow-backend
npm install
```

### 2. Create Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Choose a region close to Egypt (e.g., Frankfurt)
3. Set a strong database password
4. Wait for the project to finish setting up

### 3. Run the SQL files

In the Supabase dashboard, go to **SQL Editor** and run these files **in order**:

1. **`supabase/schema.sql`**: Creates all 16 tables, indexes, and RLS policies
2. **`supabase/functions.sql`**: Creates the `generate_reference()`, `transfer_money()`, `pay_bill()` and `own_transfer()` PostgreSQL functions
3. **`supabase/seed.sql`**: Inserts catalog data (banks, bill categories, providers, FAQs) and a demo user
4. **`supabase/storage.sql`**: Creates the private `receipts` Storage bucket used for PDF payment receipts

#### Receipts (Supabase Storage)

Receipts are saved as PDFs in the private `receipts` bucket. `POST /transactions/:id/receipt` creates the PDF,
`GET /transactions/:id/receipt` returns a link to it (valid for 1 hour). If you don't run `storage.sql`, create the
bucket in **Storage > New bucket** (name `receipts`, not public). Without it, these endpoints return `503 STORAGE_NOT_CONFIGURED`.

### 4. Configure environment

```bash
copy .env.example .env
```

Edit `.env` and fill in your Supabase credentials:

- **SUPABASE_URL**: Found in Settings → API → Project URL
- **SUPABASE_SECRET_KEY**: Found in Settings → API → `service_role` key (the **secret** one, NOT the anon key)
- **SUPABASE_PUBLISHABLE_KEY**: Found in Settings → API → `anon` key (the **public** one)

### 5. Start the server

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

The server starts on `http://localhost:3000`.

### 6. Verify

```bash
curl http://localhost:3000/health
# → {"status":"ok"}

curl http://localhost:3000/catalog/config
# → {"data":{"dailyTransferLimit":70000,...}}
```

## Demo user

After running `seed.sql`, you can log in with:

- **Phone:** `01001234567`
- **PIN:** `123456`

This user has 2 linked bank accounts (CIB with 18,250 EGP, BM with 7,180 EGP), 2 IPAs, 6 recipients, sample transactions, and notifications.


## OTP / SMS verification

This is a student project - **real SMS is not configured**. OTP verification is simulated:

- In development (`NODE_ENV` is not `production`): any 6-digit OTP is accepted. Use `123456`.
- In production: the endpoint returns an error. Replace the `verifyOtp` function with a real SMS provider (e.g., Twilio) when ready.

**Sign-up flow (no SMS needed):**

```bash
# 1. Register
curl -X POST http://localhost:3000/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"fullName":"Sara Ali","phone":"01112223344","nationalId":"30012011234567"}'

# 2. Verify OTP (use 123456 in dev)
curl -X POST http://localhost:3000/auth/verify-otp \
  -H 'Content-Type: application/json' \
  -d '{"phone":"01112223344","otp":"123456"}'

# 3. Set PIN (also pass profile data)
curl -X POST http://localhost:3000/auth/set-pin \
  -H 'Content-Type: application/json' \
  -d '{"phone":"01112223344","pin":"294710","fullName":"Sara Ali","nationalId":"30012011234567"}'
# → returns { token, refreshToken, user }

# 4. Log in
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"phone":"01112223344","pin":"294710"}'
```

## Running tests

```bash
npm test
```

## Project structure

```
swiftflow-backend/
├── src/
│   ├── config/        # env, supabase client, constants
│   ├── controllers/   # HTTP request/response handling
│   ├── middleware/     # auth, validation, error handling
│   ├── routes/        # Express route definitions
│   ├── services/      # Business logic (DB queries, fees, PIN checks)
│   ├── utils/         # fees, validators, formatters, errors
│   ├── validators/    # Zod schemas for every endpoint
│   ├── app.js         # Express app setup
│   └── server.js      # HTTP listener
├── supabase/
│   ├── schema.sql     # Database tables + RLS
│   ├── functions.sql  # Atomic transfer/bill PostgreSQL functions
│   └── seed.sql       # Catalog + demo data
├── tests/             # Jest unit + integration tests
├── package.json
├── API.md             # Full API documentation
└── README.md
```

## Architecture

**Layered:** Routes → Controllers → Services → Supabase

- **Routes** define HTTP paths and apply middleware (auth, validation)
- **Controllers** extract data from requests, call services, format responses
- **Services** contain all business logic: PIN verification, fee calculation, Supabase queries
- **Middleware** handles auth token verification, Zod validation, error formatting

## Security

- Server uses the Supabase **service-role key** (bypasses RLS) - every query explicitly filters by the authenticated user's ID
- PINs are hashed with bcrypt; plain PINs are never stored or logged
- 5 wrong PIN attempts → 30-minute lock
- All inputs validated with Zod schemas
- Helmet for HTTP security headers
- CORS enabled for mobile app access
