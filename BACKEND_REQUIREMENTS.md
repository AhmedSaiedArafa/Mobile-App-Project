# SwiftFlow - Backend Requirements

> Generated from a full read-through of every file under `src/`.
> Target stack: **Node.js + Express + Supabase (PostgreSQL)**.

---

## 1. App Overview

**SwiftFlow** is an InstaPay-style mobile money-transfer and bill-payment app for Egypt, supporting Arabic and English.

### Screens by Feature

| Feature | Screen | File |
|---------|--------|------|
| **Auth** | Login (phone or email + 6-digit PIN) | `src/screens/auth/LoginScreen.js` |
| | Sign Up (name, phone, national ID → OTP → create PIN → done) | `src/screens/auth/SignUpScreen.js` |
| **Home** | Dashboard (greeting, balance card, quick actions, recent transactions) | `src/screens/home/HomeScreen.js` |
| | Placeholder (unused tab stub) | `src/screens/home/PlaceholderScreen.js` |
| **Transfer** | Transfer hub (methods, favorites, recent) | `src/screens/transfer/TransferScreen.js` |
| | Select Recipient | `src/screens/transfer/SelectRecipientScreen.js` |
| | Transfer by IPA | `src/screens/transfer/TransferByIPAScreen.js` |
| | Transfer by Mobile | `src/screens/transfer/TransferByMobileScreen.js` |
| | Transfer by Bank Account | `src/screens/transfer/TransferByBankAccountScreen.js` |
| | Enter Transfer Amount (standalone, used for quick-transfer) | `src/screens/transfer/EnterTransferAmountScreen.js` |
| | Review Transfer (quick-transfer path) | `src/screens/transfer/QuickReviewTransferScreen.js` |
| | Transfer Result (quick-transfer path) | `src/screens/transfer/QuickTransferResultScreen.js` |
| **Payments** | Payments hub (due bills, categories, saved billers, recent) | `src/screens/payments/PaymentsScreen.js` |
| | Bill Categories grid | `src/screens/payments/BillCategoriesScreen.js` |
| | Select Service Provider | `src/screens/payments/SelectServiceProviderScreen.js` |
| | Enter Payment Details (reference, inquiry, amount) | `src/screens/payments/EnterPaymentDetailsScreen.js` |
| | Review Payment (shared for bills AND transfers) | `src/screens/payments/ReviewPaymentScreen.js` |
| | Payment/Transfer Result (shared) | `src/screens/payments/PaymentResultScreen.js` |
| **History** | Transaction History (filterable list) | `src/screens/history/TransactionHistoryScreen.js` |
| | Transaction Details | `src/screens/history/TransactionDetailsScreen.js` |
| **Accounts** | Linked Accounts list | `src/screens/accounts/LinkedAccountsScreen.js` |
| | Account Details | `src/screens/accounts/AccountDetailsScreen.js` |
| | Add Bank Account | `src/screens/accounts/AddBankAccountScreen.js` |
| **Profile** | Profile hub (user info, IPA, settings, support) | `src/screens/profile/ProfileScreen.js` |
| | Manage IPA addresses | `src/screens/profile/ManageIPAScreen.js` |
| | Settings (preferences, security, notifications, limits) | `src/screens/profile/SettingsScreen.js` |
| | Change PIN (current → new → confirm) | `src/screens/profile/ChangePINScreen.js` |
| | Trusted Devices | `src/screens/profile/TrustedDevicesScreen.js` |
| | Legal (Terms / Privacy) | `src/screens/profile/LegalScreen.js` |
| **Support** | Notifications | `src/screens/support/NotificationsScreen.js` |
| | Help & Support (contacts, search FAQs, report problem) | `src/screens/support/HelpSupportScreen.js` |
| | FAQ (searchable, categorized) | `src/screens/support/FAQScreen.js` |

### Navigation Flow

```
Auth Stack (not logged in):
  Login ─→ SignUp
         ─→ HelpSupport

Main Stack (logged in):
  Tabs ─┬─ Home ─→ Transfer, BillCategories, Accounts, TransactionHistory, Notifications, Profile
        ├─ Accounts (LinkedAccounts) ─→ AccountDetails, AddBankAccount
        ├─ Payments ─→ BillCategories → SelectServiceProvider → EnterPaymentDetails → ReviewPayment → PaymentResult
        └─ Profile ─→ ManageIPA, Settings, ChangePIN, TrustedDevices, Legal, Notifications, HelpSupport, FAQ

  Transfer ─→ TransferByIPA / TransferByMobile / TransferByBankAccount / SelectRecipient
           ─→ ReviewPayment → PaymentResult  (normal path, shared review)
           ─→ EnterTransferAmount → QuickReviewTransfer → QuickTransferResult  (quick-transfer path)
```

---

## 2. Data Entities

### 2.1 User (`user` - per-user, stored in DB)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `firstName` | string | `"Ahmed"` | - |
| `fullName` | string | `"Ahmed Saied"` | HomeScreen, ProfileScreen, EnterPaymentDetailsScreen (bill inquiry customer) |
| `fullNameAr` | string | `"أحمد سعيد"` | Same (Arabic) |
| `ipa` | string | `"ahmed.saied@swiftflow"` | ProfileScreen |
| `mobile` | string | `"01001234567"` | ProfileScreen, SignUpScreen |
| `email` | string | `"ahmed.saied@example.com"` | LoginScreen |
| `memberSince` | string | `"March 2024"` | ProfileScreen |
| `memberSinceAr` | string | `"مارس 2024"` | ProfileScreen |
| `verified` | boolean | `true` | ProfileScreen (checkmark) |

### 2.2 Support Contacts (`support` - static/config)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `phone` | string | `"19623"` | HelpSupportScreen |
| `email` | string | `"support@example.com"` | HelpSupportScreen |
| `hours` / `hoursAr` | string | `"Available 24/7"` | HelpSupportScreen |

### 2.3 User IPAs (`userIPAs` - per-user)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"ipa1"` | ManageIPAScreen |
| `address` | string | `"ahmed.saied@swiftflow"` | ManageIPAScreen, ProfileScreen |
| `accountId` | string (FK → accounts) | `"cib"` | ManageIPAScreen |
| `isDefault` | boolean | `true` | ManageIPAScreen, ProfileScreen |
| `createdAt` / `createdAtAr` | string | `"Mar 12, 2024"` | ManageIPAScreen |

### 2.4 Trusted Devices (`trustedDevices` - per-user)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"d1"` | TrustedDevicesScreen |
| `name` | string | `"iPhone 15"` | TrustedDevicesScreen |
| `os` | string | `"iOS 19.1"` | TrustedDevicesScreen |
| `icon` | string | `"phone-portrait"` | TrustedDevicesScreen |
| `location` / `locationAr` | string | `"Cairo, Egypt"` | TrustedDevicesScreen |
| `lastActive` / `lastActiveAr` | string | `"Active now"` | TrustedDevicesScreen |
| `addedOn` / `addedOnAr` | string | `"Jan 04, 2026"` | TrustedDevicesScreen |
| `current` | boolean | `true` | TrustedDevicesScreen |

### 2.5 Notifications (`notifications` - per-user)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"n1"` | NotificationsScreen |
| `type` | enum | `"transaction"` / `"security"` / `"bill"` / `"offer"` | NotificationsScreen (filter, icon) |
| `group` | string | `"Today"` / `"Earlier"` | NotificationsScreen |
| `read` | boolean | `false` | NotificationsScreen, HomeScreen (badge count) |
| `title` / `titleAr` | string | `"Money sent"` | NotificationsScreen |
| `body` / `bodyAr` | string | - | NotificationsScreen |
| `time` / `timeAr` | string | `"2:30 PM"` | NotificationsScreen |
| `link` | string? | `"Settings"` / `"Payments"` | NotificationsScreen (navigation on tap) |

### 2.6 Accounts (`accounts` - per-user, linked bank accounts)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"cib"` | LinkedAccountsScreen, AccountDetailsScreen, AccountPicker, transfer/payment flows |
| `bank` | string | `"CIB"` | AccountDetailsScreen |
| `name` / `nameAr` | string | `"CIB Current Account"` | LinkedAccountsScreen, AccountDetailsScreen, ReviewPayment |
| `number` | string | `"•••• 4821"` | LinkedAccountsScreen, AccountDetailsScreen, ReviewPayment |
| `fullNumber` | string | `"1000234567891"` | AccountDetailsScreen, AddBankAccountScreen (duplicate check) |
| `holder` | string | `"Ahmed Saied"` | AccountDetailsScreen |
| `type` | string | `"Current"` / `"Savings"` | LinkedAccountsScreen, AccountDetailsScreen |
| `balance` | number | `18250` | LinkedAccountsScreen, AccountDetailsScreen, transfer/payment (insufficient check) |
| `currency` | string | `"EGP"` | AccountDetailsScreen |
| `status` | string | `"Active"` | LinkedAccountsScreen, AccountDetailsScreen |
| `linkedOn` / `linkedOnAr` | string | `"Oct 12, 2026"` | AccountDetailsScreen |
| `logo` | string | `"CIB"` | LinkedAccountsScreen, ManageIPAScreen |
| `logoBg` | string | `"#FFFFFF"` | LinkedAccountsScreen, ManageIPAScreen |
| `logoFg` | string | `"#0A4DA2"` | LinkedAccountsScreen, ManageIPAScreen |

### 2.7 Recipients (`recipients` - per-user, saved contacts)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"r1"` | SelectRecipientScreen, TransferScreen |
| `name` / `nameAr` | string | `"Ahmed Mohamed"` | SelectRecipientScreen, TransferScreen, transfer forms |
| `ipa` | string | `"ahmed.mohamed@swiftflow"` | TransferByIPAScreen, SelectRecipientScreen |
| `mobile` | string | `"01012345678"` | TransferByMobileScreen, SelectRecipientScreen |
| `bank` | string | `"CIB"` | TransferByBankAccountScreen, SelectRecipientScreen |
| `favorite` | boolean | `true` | TransferScreen (favorites row), SelectRecipientScreen (filter) |
| `accent` | string | `"purple"` | Avatar color |

### 2.8 Transactions (`transactions` - per-user)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"t1"` | TransactionHistoryScreen, TransactionDetailsScreen |
| `type` | enum | `"sent"` / `"received"` / `"bill"` | TransactionHistoryScreen (filter, icon) |
| `group` | string | `"Today"` / `"Earlier"` | TransactionHistoryScreen |
| `title` / `titleAr` | string | `"Transfer to Ahmed Mohamed"` | TransactionHistoryScreen, TransactionDetailsScreen |
| `subtitle` / `subtitleAr` | string | `"2:30 PM"` | TransactionHistoryScreen |
| `amount` | number | `-1000` (negative = outgoing) | TransactionHistoryScreen, TransactionDetailsScreen |
| `reference` | string | `"TRX-20261026-4821"` | TransactionDetailsScreen |
| `date` / `dateAr` | string | `"Oct 26, 2026 • 2:30 PM"` | TransactionDetailsScreen |
| `from` | string | `"Main Account ••4521"` | TransactionDetailsScreen |
| `to` | string | `"ahmed.m@swiftflow"` | TransactionDetailsScreen |
| `method` / `methodAr` | string | `"Transfer by IPA"` | TransactionDetailsScreen |
| `fee` | number | `0` | TransactionDetailsScreen |

### 2.9 Recent Transactions (`recentTransactions` - per-user, subset view)

Same shape as a simplified transaction, used on HomeScreen and TransferScreen:

| Field | Type | Used by |
|-------|------|---------|
| `id`, `title`/`titleAr`, `meta`/`metaAr`, `amount`, `icon`, `accent` | - | HomeScreen, TransferScreen |

### 2.10 Saved Billers (`savedBillers` - per-user)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"s1"` | PaymentsScreen |
| `nickname` / `nicknameAr` | string | `"Home Electricity"` | PaymentsScreen |
| `categoryId` | string (FK → billCategories) | `"electricity"` | PaymentsScreen, EnterPaymentDetailsScreen |
| `providerId` | string (FK → providers) | `"nced"` | PaymentsScreen, EnterPaymentDetailsScreen |
| `reference` | string | `"0123456789"` | PaymentsScreen, EnterPaymentDetailsScreen |
| `due` | number? | `350` / `null` | PaymentsScreen (due badge) |

### 2.11 Recent Payments (`recentPayments` - per-user, subset view)

| Field | Type | Used by |
|-------|------|---------|
| `id`, `title`/`titleAr`, `meta`/`metaAr`, `amount`, `icon`, `accent` | - | PaymentsScreen |

### 2.12 Banks (`banks` - **static catalog**)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"nbe"` | AddBankAccountScreen, TransferByBankAccountScreen |
| `name` / `nameAr` | string | `"National Bank of Egypt"` | AddBankAccountScreen, TransferByBankAccountScreen, SelectRecipientScreen |
| `short` | string | `"NBE"` | AddBankAccountScreen, TransferByBankAccountScreen |
| `color` | string | `"#0B6B3A"` | TransferByBankAccountScreen |

### 2.13 Bill Categories (`billCategories` - **static catalog**)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"electricity"` | BillCategoriesScreen, PaymentsScreen, EnterPaymentDetailsScreen |
| `name` / `nameAr` | string | `"Electricity"` | BillCategoriesScreen, PaymentsScreen |
| `icon` | string | `"flash"` | BillCategoriesScreen, PaymentsScreen |
| `accent` | string | `"yellow"` | BillCategoriesScreen |
| `mode` | enum | `"inquiry"` / `"amount"` | EnterPaymentDetailsScreen |
| `field` | object | `{ label, labelAr, placeholder, placeholderAr, keyboard, min, max }` | EnterPaymentDetailsScreen |

### 2.14 Providers (`providers` - **static catalog**, keyed by category ID)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"nced"` | SelectServiceProviderScreen, EnterPaymentDetailsScreen |
| `name` / `nameAr` | string | `"North Cairo Electricity"` | SelectServiceProviderScreen, EnterPaymentDetailsScreen, PaymentsScreen |
| `short` | string | `"NC"` | SelectServiceProviderScreen, EnterPaymentDetailsScreen, PaymentsScreen |
| `color` | string | `"#E0A100"` | SelectServiceProviderScreen, PaymentsScreen |
| `services` | string[]? | `["Recharge","Postpaid Bill","Internet Bundle"]` | SelectServiceProviderScreen, EnterPaymentDetailsScreen (mobile only) |

### 2.15 FAQs (`faqs` + `faqCategories` - **static catalog**)

| Field | Type | Example | Used by |
|-------|------|---------|---------|
| `id` | string | `"f1"` | FAQScreen, HelpSupportScreen |
| `category` | string | `"General"` | FAQScreen (filter) |
| `q` / `qAr` | string | `"What is SwiftFlow?"` | FAQScreen, HelpSupportScreen |
| `a` / `aAr` | string | - | FAQScreen |

`faqCategories`: `['General', 'Transfers', 'Bills', 'IPA', 'Security', 'Fees & Limits']`

### 2.16 Account Types (`accountTypes` - **static catalog**)

`['Savings', 'Current']` - used in AddBankAccountScreen.

### 2.17 Legal texts (`legal` - **static/config**)

Defined in `src/data/legal.js`. Terms & Conditions and Privacy Policy with bilingual sections. Used by LegalScreen.

---

## 3. User Actions

| # | Action | Screen / File | Inputs | Data Changed |
|---|--------|---------------|--------|--------------|
| 1 | **Login** (phone or email + PIN) | `LoginScreen.js` | phone or email, 6-digit PIN | Authenticates user; sets `isLoggedIn = true` |
| 2 | **Sign up** | `SignUpScreen.js` | fullName, phone (Egyptian mobile), nationalId (14 digits) → OTP (6 digits) → create PIN (6 digits) → confirm PIN | Creates new user, sets PIN, logs in |
| 3 | **Logout** | `ProfileScreen.js` | - | Sets `isLoggedIn = false` |
| 4 | **Transfer by IPA** | `TransferByIPAScreen.js` → `ReviewPaymentScreen.js` → `PaymentResultScreen.js` | IPA address, source account, amount, purpose, note, PIN | Creates transaction, debits account |
| 5 | **Transfer by Mobile** | `TransferByMobileScreen.js` → `ReviewPaymentScreen.js` → `PaymentResultScreen.js` | mobile number, source account, amount, purpose, note, PIN | Creates transaction, debits account |
| 6 | **Transfer by Bank Account** | `TransferByBankAccountScreen.js` → `ReviewPaymentScreen.js` → `PaymentResultScreen.js` | bank, account number or IBAN, beneficiary name, source account, amount, purpose, note, save toggle, PIN | Creates transaction, debits account; optionally saves recipient |
| 7 | **Quick Transfer** (from favorites) | `EnterTransferAmountScreen.js` → `QuickReviewTransferScreen.js` → `QuickTransferResultScreen.js` | recipient (pre-selected), amount, note, PIN | Creates transaction, debits account |
| 8 | **Pay bill (inquiry mode)** | `EnterPaymentDetailsScreen.js` → `ReviewPaymentScreen.js` → `PaymentResultScreen.js` | category, provider, reference number → inquiry → account, PIN | Creates bill-payment transaction, debits account |
| 9 | **Pay bill (amount mode)** | Same flow | category, provider, reference, amount, account, PIN | Same |
| 10 | **Bill inquiry** | `EnterPaymentDetailsScreen.js` | category, provider, reference number | Returns bill details (customer, period, due date, amount due) - read-only |
| 11 | **Save biller** | `EnterPaymentDetailsScreen.js` toggle | nickname, categoryId, providerId, reference | Creates saved biller |
| 12 | **Add bank account** | `AddBankAccountScreen.js` | bank, holder name, account number (10–16 digits), type (Savings/Current) | Creates linked account (balance starts at 0) |
| 13 | **Create IPA** | `ManageIPAScreen.js` (CreateIPASheet) | handle (3–20 chars, alphanumeric + `.` `_` `-`), linked account ID | Creates new IPA address; if first, sets as default |
| 14 | **Set default IPA** | `ManageIPAScreen.js` | IPA id | Updates `isDefault` flag on all user IPAs |
| 15 | **Delete IPA** | `ManageIPAScreen.js` | IPA id | Removes IPA; if default was removed, first remaining becomes default |
| 16 | **Copy IPA / Share IPA** | `ManageIPAScreen.js`, `ProfileScreen.js` | - | Client-only (clipboard / share sheet) |
| 17 | **Toggle favorite recipient** | `SelectRecipientScreen.js`, `TransferScreen.js` | recipient id | Toggles `favorite` flag in favoriteIds set |
| 18 | **Mark notification read** | `NotificationsScreen.js` | notification id | Sets `read = true` |
| 19 | **Mark all notifications read** | `NotificationsScreen.js` | - | Sets `read = true` on all notifications |
| 20 | **Remove notification** | `NotificationsScreen.js` | notification id | Deletes notification |
| 21 | **Remove trusted device** | `TrustedDevicesScreen.js` | device id | Removes device (cannot remove current) |
| 22 | **Remove all other devices** | `TrustedDevicesScreen.js` | - | Removes all devices except current |
| 23 | **Change PIN** | `ChangePINScreen.js` | current PIN → new PIN → confirm | Updates user PIN |
| 24 | **Report a problem** | `HelpSupportScreen.js` (ReportSheet) | issue type, reference (optional), details (10–500 chars) | Creates support ticket, returns ticket number |
| 25 | **Update settings** | `SettingsScreen.js` | biometric, hideBalance, loginAlerts, push, transactionAlerts, billReminders, offers toggles | Persists user preferences |
| 26 | **Change language** | `LanguageSheet` (various screens) | "en" or "ar" | Client-side; persist preference on backend |
| 27 | **Toggle dark mode** | `ThemeToggle` (various screens) | - | Client-side; persist preference on backend |

---

## 4. Business Rules and Validation

### 4.1 Transfer Fee

```js
// src/utils/format.js:7-9
export function transferFee(amount) {
  if (!amount) return 0;
  return Math.min(20, Math.max(0.5, amount * 0.001));
}
```
**Rule:** 0.1% of the amount, minimum 0.50 EGP, maximum 20 EGP per transfer.

### 4.2 Bill Payment Fee

```js
// src/utils/format.js:11-14
export function billFee(amount) {
  if (!amount) return 0;
  return amount >= 1000 ? 5 : 2.5;
}
```
**Rule:** 2.50 EGP for bills under 1,000 EGP; 5.00 EGP for bills ≥ 1,000 EGP.

### 4.3 IPA Format

```js
// src/utils/format.js:37
export const isValidIPA = (v) => /^[a-z0-9._-]{3,}@swiftflow$/i.test(v.trim());
```
**Rule:** 3+ alphanumeric/`.`/`_`/`-` characters followed by `@swiftflow`. Case-insensitive.

IPA handle validation in `ManageIPAScreen.js:12`:
```js
const HANDLE_RE = /^[a-z0-9][a-z0-9._-]{2,19}$/;
```
**Rule:** Handle must start with alphanumeric, 3–20 chars total.

### 4.4 Egyptian Mobile Format

```js
// src/utils/format.js:38
export const isValidEgMobile = (v) => /^01[0125]\d{8}$/.test(v.replace(/\s/g, ''));
```
**Rule:** 11 digits, starts with `01`, third digit must be `0`, `1`, `2`, or `5`.

### 4.5 6-Digit PIN

Used in LoginScreen, SignUpScreen, ChangePINScreen, ReviewPaymentScreen, QuickReviewTransferScreen. Always 6 digits.

**Weak PIN check** (`SignUpScreen.js:95`, `ChangePINScreen.js:10`):
```js
const isWeak = (p) => /^(\d)\1{5}$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p);
```
**Rule:** PIN cannot be all same digit (e.g. 111111), ascending (123456), or descending (987654).

**Additional ChangePIN rules:**
- New PIN cannot be same as current PIN (`ChangePINScreen.js:42`).
- Confirm PIN must match new PIN (`ChangePINScreen.js:48`).

### 4.6 Daily Transfer Limit

```js
// src/screens/transfer/shared.js:11
const DAILY_LIMIT = 70000;
// Also in src/screens/transfer/EnterTransferAmountScreen.js:9
```
**Rule:** Maximum 70,000 EGP per day. Shown in SettingsScreen as both daily limit and per-transaction limit.

### 4.7 Insufficient Balance Check

Transfer forms and payment forms both check `amount + fee > account.balance`.

- `src/screens/transfer/shared.js:27` - transfer form
- `src/screens/transfer/EnterTransferAmountScreen.js:21` - quick transfer
- `src/screens/payments/EnterPaymentDetailsScreen.js:65` - bill payment

### 4.8 Bill Reference Min/Max Lengths

Each bill category defines `field.min` and `field.max` in `src/data/mock.js:163-186`. Examples:
- Electricity: 8–14 digits
- Mobile: exactly 11 digits (validated as Egyptian mobile)
- Gas: 6–12 digits
- Credit Cards: 16–19 digits
- Insurance: 6–20 chars (default keyboard, not numeric-only)
- Subscriptions: 3–50 chars

Validation in `EnterPaymentDetailsScreen.js:53-61`.

### 4.9 Duplicate Account Check

```js
// src/state/AppState.js:69
accountExists: (fullNumber) => linkedAccounts.some((a) => a.fullNumber === fullNumber),
```
Used in `AddBankAccountScreen.js:35`. Prevents linking an account number that is already linked.

### 4.10 Bank Account Number / IBAN Validation

```js
// src/screens/transfer/TransferByBankAccountScreen.js:42
const numberValid = type === 'iban' ? /^EG\d{27}$/.test(clean) : /^\d{10,16}$/.test(clean);
```
**Rule:** IBAN must be `EG` + 27 digits (29 chars total). Account number: 10–16 digits.

### 4.11 National ID Validation

```js
// src/screens/auth/SignUpScreen.js:48
const idValid = /^\d{14}$/.test(nationalId.replace(/\s/g, ''));
```
**Rule:** Exactly 14 digits.

### 4.12 Full Name Validation

```js
// src/screens/auth/SignUpScreen.js:46
const nameValid = fullName.trim().split(' ').filter(Boolean).length >= 2;
```
**Rule:** At least 2 words (first name + last name).

### 4.13 Beneficiary Name Validation (bank transfer)

```js
// src/screens/transfer/TransferByBankAccountScreen.js:43
const nameValid = beneficiary.trim().split(' ').filter(Boolean).length >= 2;
```
Same rule: at least 2 words.

### 4.14 Report Problem Minimum Length

```js
// src/screens/support/HelpSupportScreen.js:155
disabled={details.trim().length < 10}
```
**Rule:** Problem description must be at least 10 characters.

### 4.15 PIN `000000` as Error Trigger

Throughout the codebase, PIN `000000` simulates a failed/wrong PIN:
- `LoginScreen.js:42` - wrong PIN
- `SignUpScreen.js:80` - invalid OTP
- `ReviewPaymentScreen.js:34` - declined transaction
- `QuickReviewTransferScreen.js:27` - declined transaction
- `ChangePINScreen.js:36` - incorrect current PIN

This should be replaced with real server-side PIN verification.

---

## 5. Proposed Database Tables (PostgreSQL / Supabase)

### `users`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | |
| `full_name` | `text` | NOT NULL | |
| `full_name_ar` | `text` | | |
| `phone` | `text` | UNIQUE, NOT NULL | Egyptian mobile |
| `email` | `text` | UNIQUE | |
| `national_id` | `text` | UNIQUE, NOT NULL | 14 digits, encrypted at rest |
| `pin_hash` | `text` | NOT NULL | bcrypt/argon2 hash |
| `verified` | `boolean` | DEFAULT `false` | |
| `member_since` | `timestamptz` | DEFAULT `now()` | |
| `lang` | `text` | DEFAULT `'en'` | `'en'` or `'ar'` |
| `dark_mode` | `boolean` | DEFAULT `false` | |
| `created_at` | `timestamptz` | DEFAULT `now()` | |
| `updated_at` | `timestamptz` | DEFAULT `now()` | |

### `user_settings`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `user_id` | `uuid` | PK, FK → users | |
| `biometric` | `boolean` | DEFAULT `true` | |
| `hide_balance` | `boolean` | DEFAULT `false` | |
| `login_alerts` | `boolean` | DEFAULT `true` | |
| `push` | `boolean` | DEFAULT `true` | |
| `transaction_alerts` | `boolean` | DEFAULT `true` | |
| `bill_reminders` | `boolean` | DEFAULT `true` | |
| `offers` | `boolean` | DEFAULT `false` | |

### `linked_accounts`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `bank_id` | `text` | FK → banks, NOT NULL | |
| `account_name` | `text` | | Display name |
| `account_name_ar` | `text` | | |
| `account_number` | `text` | NOT NULL | Full number, encrypted |
| `masked_number` | `text` | | `•••• 4821` |
| `holder_name` | `text` | NOT NULL | |
| `account_type` | `text` | NOT NULL | `'Savings'` / `'Current'` |
| `balance` | `numeric(15,2)` | DEFAULT `0` | Synced from bank |
| `currency` | `text` | DEFAULT `'EGP'` | |
| `status` | `text` | DEFAULT `'Active'` | |
| `linked_on` | `timestamptz` | DEFAULT `now()` | |
| `logo` | `text` | | Short label |
| `logo_bg` | `text` | | Hex color |
| `logo_fg` | `text` | | Hex color |
| UNIQUE | | `(user_id, account_number)` | Prevents duplicate linking |

### `ipa_addresses`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `address` | `text` | UNIQUE, NOT NULL | `handle@swiftflow` |
| `account_id` | `uuid` | FK → linked_accounts, NOT NULL | Receiving account |
| `is_default` | `boolean` | DEFAULT `false` | |
| `created_at` | `timestamptz` | DEFAULT `now()` | |

### `recipients`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `name` | `text` | NOT NULL | |
| `name_ar` | `text` | | |
| `ipa` | `text` | | |
| `mobile` | `text` | | |
| `bank_code` | `text` | | Short code (e.g. `"CIB"`) |
| `bank_account_number` | `text` | | For bank transfers |
| `is_favorite` | `boolean` | DEFAULT `false` | |
| `accent` | `text` | | Avatar color |
| `created_at` | `timestamptz` | DEFAULT `now()` | |

### `transactions`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `type` | `text` | NOT NULL | `'sent'` / `'received'` / `'bill'` |
| `title` | `text` | NOT NULL | |
| `title_ar` | `text` | | |
| `amount` | `numeric(15,2)` | NOT NULL | Negative = outgoing |
| `fee` | `numeric(10,2)` | DEFAULT `0` | |
| `reference` | `text` | UNIQUE, NOT NULL | e.g. `IPN1234567890` |
| `status` | `text` | NOT NULL | `'success'` / `'failed'` / `'pending'` |
| `from_label` | `text` | | Display string for "from" |
| `to_label` | `text` | | Display string for "to" |
| `method` | `text` | | `'Transfer by IPA'`, `'Bill payment'`, etc. |
| `method_ar` | `text` | | |
| `from_account_id` | `uuid` | FK → linked_accounts | |
| `to_ipa` | `text` | | Recipient IPA if applicable |
| `to_mobile` | `text` | | Recipient mobile if applicable |
| `to_bank_account` | `text` | | Recipient account if applicable |
| `purpose` | `text` | | `'Family'`, `'Rent'`, etc. |
| `note` | `text` | | Max 60 chars |
| `provider_id` | `text` | | For bill payments |
| `category_id` | `text` | | For bill payments |
| `bill_reference` | `text` | | Meter/account number for bills |
| `created_at` | `timestamptz` | DEFAULT `now()` | |

### `notifications`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `type` | `text` | NOT NULL | `'transaction'`/`'security'`/`'bill'`/`'offer'` |
| `title` | `text` | NOT NULL | |
| `title_ar` | `text` | | |
| `body` | `text` | NOT NULL | |
| `body_ar` | `text` | | |
| `read` | `boolean` | DEFAULT `false` | |
| `link` | `text` | | Screen name to open |
| `created_at` | `timestamptz` | DEFAULT `now()` | |

### `trusted_devices`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `device_name` | `text` | NOT NULL | |
| `os` | `text` | | |
| `icon` | `text` | | Ionicon name |
| `location` | `text` | | |
| `location_ar` | `text` | | |
| `is_current` | `boolean` | DEFAULT `false` | |
| `last_active_at` | `timestamptz` | | |
| `added_on` | `timestamptz` | DEFAULT `now()` | |

### `saved_billers`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `nickname` | `text` | NOT NULL | |
| `nickname_ar` | `text` | | |
| `category_id` | `text` | NOT NULL | FK → bill_categories |
| `provider_id` | `text` | NOT NULL | FK → providers |
| `reference` | `text` | NOT NULL | Meter/account/policy number |
| `created_at` | `timestamptz` | DEFAULT `now()` | |

### `support_tickets`
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK → users, NOT NULL | |
| `ticket_number` | `text` | UNIQUE, NOT NULL | e.g. `TK-123456` |
| `issue_type` | `text` | NOT NULL | |
| `reference` | `text` | | Transaction reference |
| `details` | `text` | NOT NULL | |
| `status` | `text` | DEFAULT `'open'` | |
| `created_at` | `timestamptz` | DEFAULT `now()` | |

### Static Catalog Tables

#### `banks`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `text` | PK |
| `name` | `text` | NOT NULL |
| `name_ar` | `text` | |
| `short` | `text` | NOT NULL |
| `color` | `text` | |

#### `bill_categories`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `text` | PK |
| `name` | `text` | NOT NULL |
| `name_ar` | `text` | |
| `icon` | `text` | |
| `accent` | `text` | |
| `mode` | `text` | `'inquiry'` or `'amount'` |
| `field_label` | `text` | |
| `field_label_ar` | `text` | |
| `field_placeholder` | `text` | |
| `field_placeholder_ar` | `text` | |
| `field_keyboard` | `text` | |
| `field_min` | `int` | |
| `field_max` | `int` | |

#### `providers`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `text` | PK |
| `category_id` | `text` | FK → bill_categories, NOT NULL |
| `name` | `text` | NOT NULL |
| `name_ar` | `text` | |
| `short` | `text` | |
| `color` | `text` | |
| `services` | `text[]` | Nullable; e.g. `{Recharge,"Postpaid Bill"}` |

#### `faqs`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `text` | PK |
| `category` | `text` | NOT NULL |
| `question` | `text` | NOT NULL |
| `question_ar` | `text` | |
| `answer` | `text` | NOT NULL |
| `answer_ar` | `text` | |
| `sort_order` | `int` | |

---

## 6. Proposed REST API Endpoints

### Auth

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `POST` | `/api/auth/login` | `{ phone?, email?, pin }` | `{ token, user }` | LoginScreen |
| `POST` | `/api/auth/signup` | `{ fullName, phone, nationalId }` | `{ userId, otpSent: true }` | SignUpScreen (step 0) |
| `POST` | `/api/auth/verify-otp` | `{ userId, otp }` | `{ verified: true }` | SignUpScreen (step 1) |
| `POST` | `/api/auth/set-pin` | `{ userId, pin }` | `{ token, user }` | SignUpScreen (step 2) |
| `POST` | `/api/auth/logout` | - | `{ ok: true }` | ProfileScreen |
| `POST` | `/api/auth/refresh` | `{ refreshToken }` | `{ token }` | Background |

### User Profile

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/user/profile` | - | `{ user }` | ProfileScreen, HomeScreen |
| `PUT` | `/api/user/settings` | `{ lang?, darkMode?, biometric?, ... }` | `{ settings }` | SettingsScreen |
| `POST` | `/api/user/change-pin` | `{ currentPin, newPin }` | `{ ok: true }` | ChangePINScreen |

### Linked Accounts

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/accounts` | - | `{ accounts[] }` | LinkedAccountsScreen, AccountPicker, transfer/payment flows |
| `GET` | `/api/accounts/:id` | - | `{ account }` | AccountDetailsScreen |
| `POST` | `/api/accounts` | `{ bankId, holderName, accountNumber, accountType }` | `{ account }` | AddBankAccountScreen |
| `DELETE` | `/api/accounts/:id` | - | `{ ok: true }` | (future) |

### IPA Addresses

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/ipas` | - | `{ ipas[] }` | ManageIPAScreen, ProfileScreen |
| `POST` | `/api/ipas` | `{ handle, accountId }` | `{ ipa }` | ManageIPAScreen (CreateIPASheet) |
| `PUT` | `/api/ipas/:id/default` | - | `{ ok: true }` | ManageIPAScreen |
| `DELETE` | `/api/ipas/:id` | - | `{ ok: true }` | ManageIPAScreen |
| `GET` | `/api/ipas/check/:handle` | - | `{ available: boolean }` | ManageIPAScreen (availability check) |
| `GET` | `/api/ipas/resolve/:address` | - | `{ name, accent }` or 404 | TransferByIPAScreen (recipient lookup) |

### Recipients

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/recipients` | `?q=search` | `{ recipients[] }` | SelectRecipientScreen, TransferScreen |
| `POST` | `/api/recipients` | `{ name, ipa?, mobile?, bankCode?, bankAccountNumber? }` | `{ recipient }` | TransferByBankAccountScreen (save toggle) |
| `PUT` | `/api/recipients/:id/favorite` | `{ favorite: boolean }` | `{ ok: true }` | SelectRecipientScreen |

### Transfers

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `POST` | `/api/transfers` | `{ toIPA?, toMobile?, toBank?, toBankAccount?, amount, fromAccountId, purpose, note, pin }` | `{ transaction, status, reference }` | ReviewPaymentScreen, QuickReviewTransferScreen |
| `GET` | `/api/transfers/resolve-mobile/:mobile` | - | `{ name, ipa, accent }` or 404 | TransferByMobileScreen (lookup) |

### Bill Payments

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `POST` | `/api/bills/inquire` | `{ categoryId, providerId, reference }` | `{ customer, period, dueDate, due }` | EnterPaymentDetailsScreen |
| `POST` | `/api/bills/pay` | `{ categoryId, providerId, reference, amount, fromAccountId, pin, service? }` | `{ transaction, status, reference }` | ReviewPaymentScreen |

### Transactions / History

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/transactions` | `?type=sent&page=1&limit=20` | `{ transactions[], total }` | TransactionHistoryScreen, HomeScreen, TransferScreen, PaymentsScreen |
| `GET` | `/api/transactions/:id` | - | `{ transaction }` | TransactionDetailsScreen |

### Notifications

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/notifications` | `?type=all` | `{ notifications[], unreadCount }` | NotificationsScreen, HomeScreen (badge) |
| `PUT` | `/api/notifications/:id/read` | - | `{ ok: true }` | NotificationsScreen |
| `PUT` | `/api/notifications/read-all` | - | `{ ok: true }` | NotificationsScreen |
| `DELETE` | `/api/notifications/:id` | - | `{ ok: true }` | NotificationsScreen |

### Trusted Devices

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/devices` | - | `{ devices[] }` | TrustedDevicesScreen, SettingsScreen |
| `DELETE` | `/api/devices/:id` | - | `{ ok: true }` | TrustedDevicesScreen |
| `DELETE` | `/api/devices/others` | - | `{ ok: true }` | TrustedDevicesScreen |

### Saved Billers

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `GET` | `/api/saved-billers` | - | `{ billers[] }` | PaymentsScreen |
| `POST` | `/api/saved-billers` | `{ nickname, categoryId, providerId, reference }` | `{ biller }` | EnterPaymentDetailsScreen (save toggle) |
| `DELETE` | `/api/saved-billers/:id` | - | `{ ok: true }` | (future) |

### Support

| Method | URL | Request Body | Response | Called by |
|--------|-----|-------------|----------|----------|
| `POST` | `/api/support/tickets` | `{ issueType, reference?, details }` | `{ ticketNumber }` | HelpSupportScreen (ReportSheet) |

### Static Catalog (can be cached aggressively)

| Method | URL | Response | Called by |
|--------|-----|----------|----------|
| `GET` | `/api/catalog/banks` | `{ banks[] }` | AddBankAccountScreen, TransferByBankAccountScreen |
| `GET` | `/api/catalog/bill-categories` | `{ categories[] }` | BillCategoriesScreen, PaymentsScreen |
| `GET` | `/api/catalog/providers/:categoryId` | `{ providers[] }` | SelectServiceProviderScreen |
| `GET` | `/api/catalog/providers` | `{ providers: { [categoryId]: [] } }` | BillCategoriesScreen (search across providers) |
| `GET` | `/api/catalog/faqs` | `{ categories[], faqs[] }` | FAQScreen, HelpSupportScreen |

---

## 7. Frontend Files That Will Need API Integration

| File | Currently Reads From | What to Replace With |
|------|---------------------|---------------------|
| `src/screens/auth/LoginScreen.js` | Fake delay + hardcoded PIN `000000` | `POST /api/auth/login` |
| `src/screens/auth/SignUpScreen.js` | Fake delay + hardcoded OTP `000000` | `POST /api/auth/signup`, `/verify-otp`, `/set-pin` |
| `src/screens/home/HomeScreen.js` | `mock.user`, `mock.recentTransactions` | `GET /api/user/profile`, `GET /api/transactions?limit=4` |
| `src/screens/transfer/TransferScreen.js` | `mock.recipients`, `mock.recentTransactions` | `GET /api/recipients?favorite=true`, `GET /api/transactions?type=sent&limit=4` |
| `src/screens/transfer/SelectRecipientScreen.js` | `mock.recipients`, `mock.banks` | `GET /api/recipients`, `GET /api/catalog/banks` |
| `src/screens/transfer/TransferByIPAScreen.js` | `mock.recipients` (resolveIPA) | `GET /api/ipas/resolve/:address` |
| `src/screens/transfer/TransferByMobileScreen.js` | `mock.recipients` (resolveMobile) | `GET /api/transfers/resolve-mobile/:mobile` |
| `src/screens/transfer/TransferByBankAccountScreen.js` | `mock.banks` | `GET /api/catalog/banks` |
| `src/screens/transfer/shared.js` | `mock.accounts` | `GET /api/accounts` (for AccountPicker, balance check) |
| `src/screens/transfer/EnterTransferAmountScreen.js` | `mock.accounts` | `GET /api/accounts` |
| `src/screens/transfer/QuickReviewTransferScreen.js` | `mock.accounts`, fake PIN check | `GET /api/accounts`, `POST /api/transfers` |
| `src/screens/transfer/QuickTransferResultScreen.js` | Route params only | - (displays result from API response) |
| `src/screens/payments/PaymentsScreen.js` | `mock.billCategories`, `mock.savedBillers`, `mock.recentPayments`, `mock.providers` | `GET /api/catalog/bill-categories`, `GET /api/saved-billers`, `GET /api/transactions?type=bill&limit=3` |
| `src/screens/payments/BillCategoriesScreen.js` | `mock.billCategories`, `mock.providers` | `GET /api/catalog/bill-categories`, `GET /api/catalog/providers` |
| `src/screens/payments/SelectServiceProviderScreen.js` | `mock.providers` | `GET /api/catalog/providers/:categoryId` |
| `src/screens/payments/EnterPaymentDetailsScreen.js` | `mock.accounts`, `mock.savedBillers`, `mock.user`, fake bill inquiry | `GET /api/accounts`, `POST /api/bills/inquire` |
| `src/screens/payments/ReviewPaymentScreen.js` | `mock.accounts`, fake PIN check | `POST /api/bills/pay` or `POST /api/transfers` |
| `src/screens/payments/PaymentResultScreen.js` | Route params only | - (displays result) |
| `src/screens/history/TransactionHistoryScreen.js` | `mock.transactions` | `GET /api/transactions` |
| `src/screens/history/TransactionDetailsScreen.js` | `mock.transactions` | `GET /api/transactions/:id` |
| `src/screens/accounts/LinkedAccountsScreen.js` | `AppState.linkedAccounts` | `GET /api/accounts` |
| `src/screens/accounts/AccountDetailsScreen.js` | `AppState.linkedAccounts` | `GET /api/accounts/:id` |
| `src/screens/accounts/AddBankAccountScreen.js` | `mock.banks`, `mock.accountTypes`, `AppState.addLinkedAccount` | `GET /api/catalog/banks`, `POST /api/accounts` |
| `src/screens/profile/ProfileScreen.js` | `mock.user`, `mock.accounts`, `AppState.ipas` | `GET /api/user/profile`, `GET /api/ipas` |
| `src/screens/profile/ManageIPAScreen.js` | `mock.accounts`, `mock.recipients`, `AppState.ipas` | `GET /api/ipas`, `GET /api/ipas/check/:handle`, `POST /api/ipas`, etc. |
| `src/screens/profile/SettingsScreen.js` | Local state only | `GET/PUT /api/user/settings` |
| `src/screens/profile/ChangePINScreen.js` | Fake PIN check | `POST /api/user/change-pin` |
| `src/screens/profile/TrustedDevicesScreen.js` | `AppState.devices` | `GET /api/devices`, `DELETE /api/devices/:id` |
| `src/screens/support/NotificationsScreen.js` | `AppState.notifications` | `GET /api/notifications`, `PUT /api/notifications/:id/read`, etc. |
| `src/screens/support/HelpSupportScreen.js` | `mock.faqs`, `mock.support` | `GET /api/catalog/faqs`, `POST /api/support/tickets` |
| `src/screens/support/FAQScreen.js` | `mock.faqs`, `mock.faqCategories` | `GET /api/catalog/faqs` |
| `src/state/AppState.js` | Imports all mock data, holds client state | Replace with API calls + React Query / SWR / Zustand |
| `src/components/AccountPicker.js` | `mock.accounts` (imported) | Receive accounts via props or context from API |
| `src/components/BalanceCard.js` | `mock.accounts`, `mock.totalBalance` | Receive via props or context from API |

---

## 8. Issues, Inconsistencies, and Risks

### 8.1 No Duplicate `app.js` / `App.js` Issue
Only one `App.js` exists in the project root. No conflict detected.

### 8.2 Two Separate Transfer Result Flows
There are **two** result screens for transfers:
- **`QuickTransferResultScreen.js`**: used by the quick-transfer flow (recipient pre-selected from favorites → `EnterTransferAmountScreen` → `QuickReviewTransferScreen` → result).
- **`PaymentResultScreen.js`**: used by the shared `ReviewPaymentScreen` (normal transfer AND bill payment path).

This means the same "transfer" action has two different result UIs. Consider unifying them on the backend - the API should return a consistent transaction object regardless of which UI path initiated it.

### 8.3 `ReviewPaymentScreen` Shared for Both Bills and Transfers
`src/screens/payments/ReviewPaymentScreen.js` handles both `kind: 'bill'` and `kind: 'transfer'`. The API call in this screen will need to dispatch to the correct endpoint based on `kind`.

### 8.4 Hardcoded Daily Limit in Two Places
`DAILY_LIMIT = 70000` is defined in both:
- `src/screens/transfer/shared.js:11`
- `src/screens/transfer/EnterTransferAmountScreen.js:9`

This should come from the backend (`GET /api/user/profile` or a dedicated limits endpoint) so it can be changed per user.

### 8.5 Accounts Imported Directly in Many Files
`mock.accounts` is imported directly (not via AppState) in:
- `src/screens/transfer/shared.js`
- `src/screens/transfer/EnterTransferAmountScreen.js`
- `src/screens/transfer/QuickReviewTransferScreen.js`
- `src/screens/payments/EnterPaymentDetailsScreen.js`
- `src/screens/payments/ReviewPaymentScreen.js`
- `src/screens/profile/ManageIPAScreen.js`
- `src/components/AccountPicker.js` (likely)
- `src/components/BalanceCard.js` (likely)

Meanwhile `AppState` has its own `linkedAccounts` state. When migrating to the API, all direct `mock.accounts` imports need to be replaced with a single source of truth (e.g., React context from API data).

### 8.6 `totalBalance` Computed at Import Time
```js
// src/data/mock.js:130
export const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
```
This is a static value computed when the module loads. It won't update when accounts change. After API migration, compute dynamically from fetched accounts.

### 8.7 `savedBillers.due` Is Client-Side
The `due` amount on saved billers is a static value in mock data. In production, this should come from real-time bill inquiry or a background sync.

### 8.8 No Refresh Token / Token Expiry Logic
The current app has a simple boolean `isLoggedIn` toggle. The backend will need JWT access + refresh tokens, and the app will need an interceptor for token refresh and 401 handling.

### 8.9 No Pagination
Transaction history, notifications, recipients, and FAQs currently load all data at once. The API should support pagination (`?page=1&limit=20`), and the frontend will need infinite scroll or "load more."

### 8.10 Reference Number Generated Client-Side
```js
// src/utils/format.js:17-19
export function refNumber() {
  return `IPN${Date.now().toString().slice(-10)}`;
}
```
Reference numbers MUST be generated server-side to guarantee uniqueness and prevent spoofing.

### 8.11 Fee Calculation Client-Side
Transfer fees and bill fees are computed on the client. The backend should compute and return the fee, then verify it at transaction time. The client calculation can remain for display purposes, but the server is the authority.

### 8.12 Recipient Lookup Is Simulated
- **IPA lookup** (`TransferByIPAScreen.js:22-32`): Any well-formed, non-"unknown" IPA resolves to a name derived from the handle. Backend must implement real IPA resolution.
- **Mobile lookup** (`TransferByMobileScreen.js:19-20`): Numbers starting with `0155` are treated as "not registered." Backend must implement real mobile-to-user resolution.

### 8.13 Bill Inquiry Is Simulated
`EnterPaymentDetailsScreen.js:73-86`: The inquiry returns fake data with a random amount. Backend must integrate with actual biller systems or a bill aggregator API.

### 8.14 Arabic Translations Stored Alongside English in Mock Data
Every entity has `fieldAr` sibling fields. The backend should:
- Store both languages for user-generated content (names).
- Return both languages for catalog data, or accept `Accept-Language` header and return only the requested language.

### 8.15 `PlaceholderScreen` Is Unused
`src/screens/home/PlaceholderScreen.js` is imported but not used in any navigation route. It was likely used during development. Can be removed.

### 8.16 No OTP Delivery Integration
The sign-up flow shows an OTP screen but the OTP is never actually sent. Backend needs SMS OTP delivery (e.g., via Twilio or a local Egyptian SMS gateway).

### 8.17 No Real PIN Verification
PIN entry on login and transactions accepts any 6-digit value (except `000000`). Backend must hash-compare against the stored PIN.

### 8.18 Balance Not Updated After Transaction
After a successful transfer or bill payment, the app navigates to the result screen and then home, but `AppState.linkedAccounts` balances are never decremented. The backend response should return the updated balance, and the app should refresh account data.
