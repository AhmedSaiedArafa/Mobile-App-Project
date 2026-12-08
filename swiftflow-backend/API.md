# SwiftFlow API Reference

**Base URL:** `http://localhost:3000`

**Auth:** Most endpoints require a Bearer token in the `Authorization` header.

**Response format:**
- Success: `{ "data": ... }`
- Error: `{ "error": { "code": "...", "message": "...", ...extra } }`

**Common error codes:**

| HTTP | Code | Meaning | Extra fields |
|------|------|---------|--------------|
| 400 | `VALIDATION_ERROR` | Request body failed Zod validation | - |
| 401 | `UNAUTHORIZED` | Missing, invalid, or expired Bearer token | - |
| 404 | `NOT_FOUND` | Resource or endpoint not found | - |
| 409 | `CONFLICT` | Duplicate (e.g., phone already registered) | - |
| 422 | `WRONG_PIN` | PIN does not match | `attemptsLeft` (int) |
| 422 | `INSUFFICIENT_BALANCE` | Not enough funds | - |
| 422 | `DAILY_LIMIT_EXCEEDED` | Over 70,000 EGP/day | - |
| 423 | `PIN_LOCKED` | Too many wrong PINs (locked 30 min) | `minutesRemaining` (int) |

---

## Auth

### POST /auth/signup
Register a new user (initiates OTP flow).

| Field | Type | Required |
|-------|------|----------|
| fullName | string | yes |
| phone | string (Egyptian mobile) | yes |
| nationalId | string (14 digits) | yes |
| email | string | no |

### POST /auth/verify-otp
Verify the OTP sent to the phone.

| Field | Type | Required |
|-------|------|----------|
| phone | string | yes |
| otp | string (6 digits) | yes |

### POST /auth/set-pin
Set the 6-digit PIN after OTP verification.

| Field | Type | Required |
|-------|------|----------|
| phone | string | yes |
| pin | string (6 digits) | yes |

**Returns:** `{ token, refreshToken, user }`

### POST /auth/login
Login with phone/email and PIN.

| Field | Type | Required |
|-------|------|----------|
| phone | string | phone or email required |
| email | string | phone or email required |
| pin | string (6 digits) | yes |

**Returns:** `{ token, refreshToken, user }`

### POST /auth/refresh
Refresh an expired access token.

| Field | Type | Required |
|-------|------|----------|
| refreshToken | string | yes |

### POST /auth/logout
Invalidate the current session. Requires Bearer token.

---

## Profile (Me)

### GET /me 🔒
Get current user profile + settings.

### PATCH /me/settings 🔒
Update user settings.

| Field | Type |
|-------|------|
| lang | "en" or "ar" |
| darkMode | boolean |
| biometric | boolean |
| hideBalance | boolean |
| loginAlerts | boolean |
| push | boolean |
| transactionAlerts | boolean |
| billReminders | boolean |
| offers | boolean |

### POST /me/change-pin 🔒
Change the 6-digit PIN.

| Field | Type | Required |
|-------|------|----------|
| currentPin | string (6 digits) | yes |
| newPin | string (6 digits) | yes |

---

## Accounts

### GET /accounts 🔒
List all linked bank accounts. Returns `{ accounts: [...], totalBalance }`.

### GET /accounts/:id 🔒
Get a single account by ID.

### POST /accounts 🔒
Link a new bank account.

| Field | Type | Required |
|-------|------|----------|
| bankId | integer | yes |
| holderName | string | yes |
| accountNumber | string (12-20 digits) | yes |
| accountType | "Savings" or "Current" | yes |

---

## IPA Addresses

### GET /ipas 🔒
List user's IPA addresses.

### POST /ipas 🔒
Create a new IPA address.

| Field | Type | Required |
|-------|------|----------|
| handle | string (3-20 chars, starts with letter/digit) | yes |
| accountId | uuid | yes |

### PATCH /ipas/:id/default 🔒
Set an IPA as the default.

### DELETE /ipas/:id 🔒
Delete an IPA address.

### GET /ipas/check?handle=... 🔒
Check if a handle is available. Returns `{ available, address }`.

### GET /ipas/resolve?address=... 🔒
Resolve an IPA address to a name. Returns `{ name, nameAr, accent }`.

---

## Recipients

### GET /recipients?q=... 🔒
List recipients. Optional `q` parameter for search.

### POST /recipients 🔒
Add a new recipient.

| Field | Type | Required |
|-------|------|----------|
| name | string | yes |
| nameAr | string | no |
| ipa | string | no |
| mobile | string | no |
| bankCode | string | no |
| bankAccountNumber | string | no |
| accent | string | no |

### PATCH /recipients/:id/favorite 🔒
Toggle favorite status.

| Field | Type | Required |
|-------|------|----------|
| favorite | boolean | yes |

---

## Transfers

### POST /transfers 🔒
Execute a money transfer. Requires PIN.

| Field | Type | Required |
|-------|------|----------|
| fromAccountId | uuid | yes |
| amount | number (> 0) | yes |
| pin | string (6 digits) | yes |
| toIPA | string | one of toIPA/toMobile/toBankAccount |
| toMobile | string | one of toIPA/toMobile/toBankAccount |
| toBankAccount | string | one of toIPA/toMobile/toBankAccount |
| toBeneficiaryName | string | no |
| purpose | string | no |
| note | string | no |

**Fee:** 0.1% of amount, min 0.50 EGP, max 20 EGP (server-calculated).

**Daily limit:** 70,000 EGP.

### GET /transfers/resolve-mobile?mobile=... 🔒
Look up a user by mobile number. Returns `{ name, nameAr, ipa, accent }`.

---

## Bills

### POST /bills/inquire 🔒
Simulate a bill inquiry (deterministic: same reference → same amount).

| Field | Type | Required |
|-------|------|----------|
| categoryId | integer | yes |
| providerId | integer | yes |
| reference | string | yes |

### POST /bills/pay 🔒
Pay a bill. Requires PIN.

| Field | Type | Required |
|-------|------|----------|
| fromAccountId | uuid | yes |
| categoryId | integer | yes |
| providerId | integer | yes |
| reference | string | yes |
| amount | number (> 0) | yes |
| pin | string (6 digits) | yes |
| service | string | no |

**Fee:** 2.50 EGP (under 1000) or 5 EGP (1000+), server-calculated.

---

## Transactions

### GET /transactions?limit=20&cursor=...&type=... 🔒
Paginated transaction list. Cursor-based.

| Param | Type | Default |
|-------|------|---------|
| limit | number (1-50) | 20 |
| cursor | ISO date string | none |
| type | "all", "sent", "received", "bill" | all |

**Returns:** `{ data: [...], nextCursor }`

### GET /transactions/:id 🔒
Get a single transaction.

---

## Notifications

### GET /notifications?limit=20&cursor=...&type=... 🔒
Paginated notifications. Returns `{ data, nextCursor, unreadCount }`.

### PATCH /notifications/:id/read 🔒
Mark a single notification as read.

### PATCH /notifications/read-all 🔒
Mark all notifications as read.

### DELETE /notifications/:id 🔒
Delete a notification.

---

## Devices

### GET /devices 🔒
List trusted devices.

### DELETE /devices/:id 🔒
Remove a specific device (cannot remove current device).

### DELETE /devices/others 🔒
Remove all devices except the current one.

---

## Catalog (Public)

### GET /catalog/config
App configuration: limits, fee structure, support info.

### GET /catalog/banks
List of Egyptian banks.

### GET /catalog/bill-categories
List of bill categories with field definitions.

### GET /catalog/bill-categories/:categoryId/providers
Providers for a given bill category.

### GET /catalog/faqs
FAQs grouped by category, bilingual.

## Catalog (Authenticated)

### GET /catalog/saved-billers 🔒
User's saved billers.

### POST /catalog/saved-billers 🔒
Save a biller.

| Field | Type | Required |
|-------|------|----------|
| nickname | string | yes |
| nicknameAr | string | no |
| categoryId | integer | yes |
| providerId | integer | yes |
| reference | string | yes |

### DELETE /catalog/saved-billers/:id 🔒
Delete a saved biller.

### POST /catalog/support-tickets 🔒
Create a support ticket.

| Field | Type | Required |
|-------|------|----------|
| issueType | string | yes |
| details | string | yes |
| reference | string | no |

---

## Health

### GET /health
Returns `{ "status": "ok" }`. Use for uptime monitoring.
