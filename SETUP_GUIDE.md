# SwiftFlow Setup Guide

This guide takes you from nothing to the SwiftFlow app running on your phone, with every feature working:
login, transfers between users, **Between my accounts**, bill payments, **calendar bill reminders** (Expo Calendar)
and **PDF receipts saved to the cloud** (Supabase Storage).

Plan on about **30–40 minutes** the first time.

---

## What SwiftFlow is

SwiftFlow is an InstaPay-style money transfer and bill payment app for Egypt, in English and Arabic. It has two parts:

| Part | Folder | What it is |
|---|---|---|
| **Mobile app** | the main project folder | React Native + Expo. Runs on your phone through the **Expo Go** app. |
| **Backend server** | `swiftflow-backend/` | Node.js + Express. Runs on your PC and talks to the database. |
| **Database & storage** | online at supabase.com | Supabase (free): the database, logins, and the storage for PDF receipts. |

Your phone talks to the backend on your PC over Wi-Fi, and the backend talks to Supabase.

---

## 1. Install the tools (once)

1. **Node.js** (LTS version) from <https://nodejs.org>. Install with the default options.
   Check it in a terminal (PowerShell):
   ```powershell
   node -v
   ```
   Any version 18 or newer is fine.
2. **Expo Go** on your phone, from the Google Play Store or Apple App Store.
   It must support **Expo SDK 58**: if Expo Go later says the project is incompatible, update Expo Go.
3. **A code editor** (optional), e.g. VS Code: <https://code.visualstudio.com>.
4. **A Supabase account**, free at <https://supabase.com> (only needed for option A in step 3).

You do **not** need Android Studio, Xcode or an emulator.

---

## 2. Get the project onto your PC

1. Unzip the project somewhere simple, for example `C:\Projects\SwiftFlow`.
   Avoid very long paths or folders synced by OneDrive.
2. Open a terminal **in the project folder** (the one that contains `package.json`, `App.js` and the
   `swiftflow-backend` folder). In VS Code: **File → Open Folder**, then **Terminal → New Terminal**.

> The zip should **not** contain `node_modules` folders or `.env` files. You create those in the next steps.

---

## 3. Set up Supabase (the database)

Choose **one** option:

- **Option A: your own Supabase project (recommended).** You get your own data and can't break anyone else's.
- **Option B: use your friend's existing project.** Skip to step 4 and ask them to send you their three
  Supabase values **privately** (not in a group chat). You share the same users and data.

### Option A: create your own project

1. On <https://supabase.com/dashboard> click **New project**.
   - Name: `swiftflow` (anything works)
   - Database password: choose one and save it
   - Region: **Central EU (Frankfurt)** (closest to Egypt)
   - Wait 1–2 minutes until the project is ready.
2. Open **SQL Editor** (left sidebar). For **each file below, in this exact order**:
   open the file from the project in your editor, copy **all** of it, paste it into a new SQL Editor query, click **Run**,
   and check it says **Success**.

   | # | File | What it creates |
   |---|---|---|
   | 1 | `swiftflow-backend/supabase/schema.sql` | All tables and security rules |
   | 2 | `swiftflow-backend/supabase/functions.sql` | Money transfer, bill payment and **between my accounts** functions |
   | 3 | `swiftflow-backend/supabase/seed.sql` | Banks, bill providers, FAQs and the **demo user** |
   | 4 | `swiftflow-backend/supabase/storage.sql` | The private **`receipts`** storage bucket for PDF receipts |

   Run each one **only once** on a new project (running `schema.sql` twice gives "already exists" errors; that's harmless,
   but don't delete anything to "fix" it). `functions.sql` is always safe to run again.
3. Check the bucket exists: **Storage** (left sidebar) should list a bucket called **`receipts`**, marked private.
   If it doesn't, click **New bucket**, name it exactly `receipts`, leave **Public bucket** off, and save.
4. Get your three keys: **Project Settings → API** (in newer dashboards, **Project Settings → API Keys** and **Data API**):
   - **Project URL** → looks like `https://abcdefgh.supabase.co`
   - **anon / public / publishable** key
   - **service_role / secret** key (click **Reveal**). **Keep this one secret**, it has full access to your database.

Nothing else in Supabase needs changing: email sign-in is on by default, and the backend creates login accounts itself.

---

## 4. Set up the backend

In the terminal, from the project folder:

```powershell
cd swiftflow-backend
```

```powershell
npm install
```

```powershell
copy .env.example .env
```

Open `swiftflow-backend\.env` in your editor and fill it in with the values from step 3:

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SECRET_KEY=your-service_role-secret-key
SUPABASE_PUBLISHABLE_KEY=your-anon-public-key
PORT=3000
```

Start the server:

```powershell
npm run dev
```

You should see `SwiftFlow backend running on http://0.0.0.0:3000`. **Leave this terminal open** while you use the app.
If Windows Firewall asks whether to allow Node.js, tick **Private networks** and click **Allow**, otherwise your phone can't reach the server.

Check it works by opening <http://localhost:3000/health> in your browser. You should see `{"status":"ok"}`.

---

## 5. Set up the mobile app

Open a **second** terminal in the main project folder (not inside `swiftflow-backend`).

```powershell
npm install
```

```powershell
copy .env.example .env
```

Find your PC's local IP address:

```powershell
ipconfig
```

Look under your **Wi-Fi** adapter for **IPv4 Address**, for example `192.168.1.7`.
Open the `.env` file in the **main project folder** and set:

```
EXPO_PUBLIC_API_URL=http://192.168.1.7:3000
```

(use your own IP, not `localhost`, because `localhost` on the phone means the phone itself).

Start the app:

```powershell
npx expo start
```

A QR code appears in the terminal.

---

## 6. Open it on your phone

1. Make sure your **phone and PC are on the same Wi-Fi** network.
2. **Android:** open Expo Go and tap **Scan QR code**. **iPhone:** scan the QR code with the Camera app.
3. The first load takes a minute while the app bundles.

### Log in

- **Demo user** (comes from `seed.sql`): phone **`01001234567`**, PIN **`123456`**.
  It has two bank accounts (CIB and Banque Misr) with money, IPAs, saved recipients and past transactions.
- Or tap **Sign up** to create your own user. The SMS code is simulated: enter **`123456`** as the OTP.
  New users start with **no bank account**: add one under **Accounts → Add bank account** (it starts at 0 EGP).

---

## 7. Try every feature

| Feature | Where | What to expect |
|---|---|---|
| **Send money to another user** | Send Money → SwiftFlow Address / Mobile Number / Bank Account | Your balance goes down by amount + small fee; theirs goes up; both get a history entry and a notification |
| **Between my accounts** | Send Money → **Between my accounts** (below the four options) | Pick From and To accounts; moves instantly with **no fee**; shows on both accounts' history. Needs 2 linked accounts |
| **Pay a bill** | Payments → pick a category → provider → enter a reference → **Inquire** | Shows the bill amount and due date, then Review → PIN |
| **Calendar reminder** (Expo Calendar, used instead of the Google Calendar API) | On the **Bill Details** card after Inquire → **Remind me** | Asks for calendar permission, then adds the due date to your phone's calendar with an alert one day before |
| **Save receipt to cloud** (Supabase Storage, used instead of Google Cloud Storage) | Success screen after any payment/transfer → **Save receipt to cloud** | Uploads a PDF receipt; the button becomes **View receipt (PDF)** |
| **View any receipt** | Home → Transaction History → tap a transaction → **View receipt (PDF)** | Opens the PDF (saves it first if needed) |
| **Manage saved billers** | Payments → **Manage** (next to Saved Billers) | Lists your saved billers; tap one to pay it, the bin icon to remove it, or **Add biller** |
| **All bill payments** | Payments → **View All** (next to Recent Payments) | Opens Transaction History with the **Bills** filter already on |
| **Arabic** | Profile → Language | Whole app switches to Arabic, right-to-left |

To test transfers **between two people**, sign up a second user (on another phone, or log out and sign up),
give them a bank account and an IPA (Profile → Manage IPA), then send money to that IPA or mobile number from the demo user.

---

## 8. Every time after the first

Two terminals:

```powershell
cd swiftflow-backend; npm run dev
```

```powershell
npx expo start
```

If your PC's IP address changed (different Wi-Fi, or after a restart), update `EXPO_PUBLIC_API_URL` in the main `.env`
and restart `npx expo start`.

---

## 9. Run the tests (optional)

App tests (main folder):

```powershell
npm test
```

Backend tests:

```powershell
cd swiftflow-backend; npm test
```

The tests use fake data, so they don't need Supabase or the server running.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| App shows **network error / can't log in / spinner forever** | Backend not running, wrong IP in `.env`, phone on a different Wi-Fi, or Windows Firewall blocking Node. Open `http://YOUR_IP:3000/health` **in your phone's browser**. If that doesn't load, the phone can't reach the PC. |
| Backend exits with **Missing required env var** | `swiftflow-backend\.env` is missing or a value is empty. Re-check step 4. |
| Login says **Invalid credentials** for the demo user | `seed.sql` wasn't run, or ran with errors. Run it in the SQL Editor. |
| **"Receipt storage isn't set up on the server yet"** | The `receipts` bucket is missing or misspelled. Run `storage.sql` or create the bucket (step 3.3). |
| Between my accounts says **not installed** / transfer errors mentioning a function | Run `functions.sql` again in the SQL Editor (it's safe to re-run), then restart the backend. |
| **"This user has no bank account linked…"** when sending | The receiver must add a bank account first (Accounts → Add bank account). |
| Expo Go says **project is incompatible / SDK version** | Update Expo Go from the store. |
| Changed `.env` but nothing changed | Stop `npx expo start` (Ctrl+C) and start it again; for the backend, restart `npm run dev`. |
| **Remind me** says calendar access not allowed | Allow Calendar for Expo Go in your phone's Settings → Apps → Expo Go → Permissions. |
| `npm install` fails | Delete that folder's `node_modules` folder (keep `package-lock.json`) and run `npm install` again on a stable connection. |

---

## Project map (for reference)

```
├── App.js, index.js            app entry
├── src/
│   ├── screens/                every screen (transfer, payments, history, profile…)
│   ├── services/api/           calls to the backend
│   ├── services/calendar.js    Expo Calendar bill reminders
│   ├── services/receipts.js    open/save cloud receipts
│   └── i18n/                   English + Arabic text
├── __tests__/                  app tests
└── swiftflow-backend/
    ├── src/                    Express routes, controllers, services
    │   └── services/receiptsService.js   builds PDF + uploads to Supabase Storage
    ├── supabase/               schema.sql, functions.sql, seed.sql, storage.sql
    ├── tests/                  backend tests
    ├── README.md, API.md       backend details and every API endpoint
```

**Security note:** never post the `SUPABASE_SECRET_KEY` publicly or commit a `.env` file. If it leaks, rotate it in
Supabase (Project Settings → API) and update `swiftflow-backend\.env`.
