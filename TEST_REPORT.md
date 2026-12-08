# SwiftFlow Test Report

## Tools Used

| Tool | Version | Purpose |
|------|---------|---------|
| Jest | jest-expo preset | Test runner |
| @testing-library/react-native | 14.1.1 | Component testing (render, screen, fireEvent, waitFor) |
| react-test-renderer | 19.3.1 | Required peer dependency for RNTL |
| Maestro | Latest CLI | E2E mobile testing |

## Test Results Summary

```
Test Suites: 11 passed, 11 total
Tests:       62 passed, 62 total
Snapshots:   0 total
Time:        ~8 s
```

All tests pass with zero console.error warnings and zero act() warnings.

### act() Environment Fix

The React act() test environment is configured via:
- `jest.setup.js` (registered in `setupFilesAfterEnv`) sets `global.IS_REACT_ACT_ENVIRONMENT = true`
- Async state updates in component tests are properly awaited using `act()`, `waitFor()`, and `screen.findBy*` queries to prevent state updates from leaking outside the test lifecycle

## Unit Tests

| Test File | Test Name | Type | What It Checks | Expected | Actual | Pass/Fail |
|-----------|-----------|------|----------------|----------|--------|-----------|
| format.test.js | transferFee returns 0 for empty amount | Unit | transferFee('') | 0 | 0 | ✅ PASS |
| format.test.js | transferFee returns minimum 0.50 | Unit | transferFee(100) | 0.50 | 0.50 | ✅ PASS |
| format.test.js | transferFee returns 0.1% for mid-range | Unit | transferFee(5000) | 5 | 5 | ✅ PASS |
| format.test.js | transferFee caps at 20 | Unit | transferFee(50000) | 20 | 20 | ✅ PASS |
| format.test.js | billFee returns 0 for zero | Unit | billFee(0) | 0 | 0 | ✅ PASS |
| format.test.js | billFee returns 2.5 below 1000 | Unit | billFee(500) | 2.5 | 2.5 | ✅ PASS |
| format.test.js | billFee returns 5 for 1000+ | Unit | billFee(1000) | 5 | 5 | ✅ PASS |
| format.test.js | formatMoney adds commas and decimals | Unit | formatMoney(1234567) | "1,234,567.00" | "1,234,567.00" | ✅ PASS |
| format.test.js | formatMoney handles negative | Unit | formatMoney(-500) | "-500.00" | "-500.00" | ✅ PASS |
| format.test.js | formatMoney returns 0.00 for non-numeric | Unit | formatMoney('abc') | "0.00" | "0.00" | ✅ PASS |
| format.test.js | isValidIPA accepts valid IPA | Unit | isValidIPA('user@swiftflow') | true | true | ✅ PASS |
| format.test.js | isValidIPA rejects short username | Unit | isValidIPA('ab@swiftflow') | false | false | ✅ PASS |
| format.test.js | isValidIPA is case-insensitive | Unit | isValidIPA('User@SwiftFlow') | true | true | ✅ PASS |
| format.test.js | isValidEgMobile accepts valid prefixes | Unit | 010/011/012/015 | true | true | ✅ PASS |
| format.test.js | isValidEgMobile rejects invalid | Unit | Bad prefix/length | false | false | ✅ PASS |
| format.test.js | isValidEgMobile strips spaces | Unit | '010 1234 5678' | true | true | ✅ PASS |
| format.test.js | initials from two words | Unit | initials('Ahmed Said') | "AS" | "AS" | ✅ PASS |
| format.test.js | initials from single word | Unit | initials('Ahmed') | "A" | "A" | ✅ PASS |
| format.test.js | initials from 3+ words | Unit | initials('a b c') | "AC" | "AC" | ✅ PASS |
| format.test.js | initials from empty | Unit | initials('') | "" | "" | ✅ PASS |
| format.test.js | billFee boundary at 999.99 | Unit | billFee(999.99) | 2.5 | 2.5 | ✅ PASS |
| format.test.js | transferFee boundary at exactly 500 | Unit | transferFee(500) | 0.50 | 0.50 | ✅ PASS |
| search.test.js | matches English field | Unit | matches(item, 'name', 'nour') | true | true | ✅ PASS |
| search.test.js | matches Arabic field | Unit | matches(item, 'name', 'نور') | true | true | ✅ PASS |
| search.test.js | returns false when no match | Unit | matches(item, 'name', 'xyz') | false | false | ✅ PASS |
| search.test.js | returns false for missing field | Unit | matches(item, 'phone', 'x') | false | false | ✅ PASS |
| search.test.js | matches partial query | Unit | matches(item, 'name', 'nou') | true | true | ✅ PASS |
| apiClient.test.js | ApiError carries status and code | Unit | Error construction | status=422, code='WRONG_PIN' | Same | ✅ PASS |
| apiClient.test.js | setTokens stores, getToken retrieves | Unit | Token persistence | 'tok123' | 'tok123' | ✅ PASS |
| apiClient.test.js | clearTokens removes both | Unit | Token removal | null | null | ✅ PASS |
| apiClient.test.js | returns data on 200 success | Unit | api() happy path | {id:1, name:'Test'} | Same | ✅ PASS |
| apiClient.test.js | throws ApiError on error response | Unit | api() error path | ApiError with status=422 | Same | ✅ PASS |
| apiClient.test.js | handles network failure | Unit | api() network error | TypeError thrown | Same | ✅ PASS |
| apiClient.test.js | adds Bearer token when auth is true | Unit | Authorization header | 'Bearer my-token' | Same | ✅ PASS |
| apiClient.test.js | retries once after 401 via refresh | Unit | Token refresh flow | 3 fetch calls, success | Same | ✅ PASS |
| apiClient.test.js | clears tokens when refresh fails | Unit | Session expiry | token=null, throws | Same | ✅ PASS |

## Component Tests

| Test File | Test Name | Type | What It Checks | Expected | Actual | Pass/Fail |
|-----------|-----------|------|----------------|----------|--------|-----------|
| PinPad.test.js | tapping a digit calls onChange | Component | PIN key press triggers onChange | onChange('1') | Same | ✅ PASS |
| PinPad.test.js | 6th digit calls onComplete | Component | Full PIN triggers completion | onComplete('123456') | Same | ✅ PASS |
| PinPad.test.js | delete key removes last digit | Component | Backspace removes digit | onChange('12') | Same | ✅ PASS |
| PinPad.test.js | displays error text | Component | Error prop shown | 'Incorrect PIN' visible | Same | ✅ PASS |
| TextField.test.js | displays error text | Component | Error text rendered | Text visible | Same | ✅ PASS |
| TextField.test.js | displays helper when no error | Component | Helper text rendered | Text visible | Same | ✅ PASS |
| TextField.test.js | displays label | Component | Label rendered | Text visible | Same | ✅ PASS |
| TextField.test.js | error takes precedence over helper | Component | Error shown, helper hidden | Error visible, helper null | Same | ✅ PASS |
| AmountInput.test.js | displays error text | Component | Error text | Text visible | Same | ✅ PASS |
| AmountInput.test.js | displays helper | Component | Helper text | Text visible | Same | ✅ PASS |
| AmountInput.test.js | displays EGP currency | Component | Currency label | 'EGP' visible | Same | ✅ PASS |
| BalanceCard.test.js | displays total balance (0) | Component | Zero balance with no accounts | /0\.00/ visible | Same | ✅ PASS |
| BalanceCard.test.js | displays EGP currency | Component | Currency label | 'EGP' visible | Same | ✅ PASS |
| LoginScreen.test.js | login button disabled (empty phone) | Component | No API call on empty input | mockLogin not called | Same | ✅ PASS |
| LoginScreen.test.js | login button disabled (too short) | Component | No PIN step with invalid phone | 'Enter your PIN' absent | Same | ✅ PASS |
| LoginScreen.test.js | valid phone → PIN → login | Component | Full login flow | mockLogin called with phone+pin | Same | ✅ PASS |
| LoginScreen.test.js | WRONG_PIN shows attempts left | Component | Error message on wrong PIN | 'Incorrect PIN' + '2 attempts' | Same | ✅ PASS |
| LoginScreen.test.js | PIN_LOCKED shows locked message | Component | Lockout error message | 'locked' + '15' minutes | Same | ✅ PASS |
| TransferByIPAScreen.test.js | invalid IPA shows error | Component | Validation error after blur | Error text with 'min 3' | Same | ✅ PASS |
| TransferByIPAScreen.test.js | resolves valid IPA | Component | API call after debounce | resolveAddress('nour.ibrahim@swiftflow') | Same | ✅ PASS |
| TransactionHistoryScreen.test.js | loading indicator initially | Component | No data shown while loading | 'No data available.' absent | Same | ✅ PASS |
| TransactionHistoryScreen.test.js | renders transaction list | Component | Mock data displayed | Transaction titles visible | Same | ✅ PASS |
| TransactionHistoryScreen.test.js | error + Try Again on failure | Component | Error state with retry | Error text + button visible | Same | ✅ PASS |
| TransactionHistoryScreen.test.js | Try Again retries the fetch | Component | Retry button works | New data displayed after retry | Same | ✅ PASS |
| i18nArabic.test.js | English → Arabic switch | Component | Language context switches | Arabic translations shown | Same | ✅ PASS |
| i18nArabic.test.js | money() uses Arabic currency | Component | Money formatter in Arabic | Contains 'ج.م' | Same | ✅ PASS |

## Coverage Summary

| Directory | Stmts | Branch | Funcs | Lines |
|-----------|-------|--------|-------|-------|
| src/utils/format.js | 66.66% | 47.05% | 77.77% | 60% |
| src/utils/search.js | 100% | 100% | 100% | 100% |
| src/services/api/client.js | 93.87% | 76.92% | 80% | 100% |
| src/i18n/index.js | 100% | 75% | 100% | 100% |
| src/components/PinPad.js | 89.47% | 92.3% | 100% | 100% |
| src/components/TextField.js | 63.63% | 71.42% | 50% | 63.63% |
| src/components/BalanceCard.js | 85.71% | 73.33% | 75% | 100% |
| src/components/Screen.js | 100% | 80% | 100% | 100% |
| src/screens/auth/LoginScreen.js | 74.57% | 54.76% | 33.33% | 77.77% |
| src/screens/transfer/TransferByIPAScreen.js | 80.76% | 76.19% | 75% | 82.6% |
| src/screens/history/TransactionHistoryScreen.js | 94.73% | 80.76% | 85.71% | 93.93% |

## Maestro E2E Flows

| Flow File | Description | How to Run |
|-----------|-------------|------------|
| `.maestro/login.yaml` | Happy-path login (phone + PIN) → Home | `maestro test .maestro/login.yaml` |
| `.maestro/wrong-pin.yaml` | Login with incorrect PIN → error message | `maestro test .maestro/wrong-pin.yaml` |
| `.maestro/transfer-ipa.yaml` | Login → Send Money → IPA transfer entry | `maestro test .maestro/transfer-ipa.yaml` |
| `.maestro/logout.yaml` | Login → Profile → Logout → Login screen | `maestro test .maestro/logout.yaml` |
| `.maestro/subflows/login.yaml` | Shared login subflow (reused by others) | Used via `runFlow:` |

### Running Maestro

1. Start the Expo dev server: `npx expo start`
2. Start Android emulator or connect a device with Expo Go
3. Run all flows: `maestro test .maestro/`
4. Run one flow: `maestro test .maestro/login.yaml`

See [.maestro/README.md](.maestro/README.md) for Windows setup.

## 3 Key Unit Tests

### 1. API Client - Token Refresh on 401
**File:** `__tests__/unit/apiClient.test.js` - "retries once after 401 via refresh, then succeeds"

Tests the core auth retry mechanism: when a request returns 401, the client automatically calls the refresh endpoint, stores the new token, and retries the original request. This ensures users don't get logged out unnecessarily. The test verifies exactly 3 fetch calls happen (original → refresh → retry) and the final result is correct.

### 2. LoginScreen - WRONG_PIN Error Handling
**File:** `__tests__/components/LoginScreen.test.js` - "WRONG_PIN shows attempts left message"

Tests the complete login flow through two steps: entering a valid phone number, navigating to the PIN screen, entering an incorrect PIN, and verifying that the specific WRONG_PIN error from the backend is displayed to the user with the remaining attempts count. This exercises the ApiError class, the error code branching, and the i18n error message formatting.

### 3. TransactionHistoryScreen - Error + Retry
**File:** `__tests__/components/TransactionHistoryScreen.test.js` - "Try Again button retries the fetch"

Tests the per-user data loading pattern used throughout the app: when the API fails, the screen shows an error message with a "Try Again" button. Pressing retry triggers a new API call and renders the data on success. This validates the loading → error → retry → success state machine that replaced the old mock-data fallback.
