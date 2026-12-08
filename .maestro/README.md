# Maestro E2E Flows

End-to-end UI tests for SwiftFlow using [Maestro](https://maestro.mobile.dev).

## Prerequisites (Windows)

1. Install Maestro CLI via PowerShell:
   ```powershell
   iwr https://get.maestro.mobile.dev -UseBasicParsing | iex
   ```
   Or via Chocolatey: `choco install maestro`

2. Install Android Studio with an Android emulator (API 30+), or connect a physical device with USB debugging enabled.

3. Install Expo Go on the emulator/device.

4. Start the Expo dev server:
   ```bash
   npx expo start
   ```

## Running flows

Run a single flow:
```bash
maestro test .maestro/login.yaml
```

Run all flows:
```bash
maestro test .maestro/
```

## Flows

| File | Description |
|---|---|
| `login.yaml` | Happy-path login with phone + PIN |
| `wrong-pin.yaml` | Login with incorrect PIN, verifies error |
| `transfer-ipa.yaml` | Transfer via IPA: login, navigate, enter IPA |
| `logout.yaml` | Login, navigate to profile, logout, verify return to login |
| `subflows/login.yaml` | Shared login subflow reused by other flows |

## Notes

- Flows use `host.exp.exponent` as the appId (Expo Go).
- The `openLink` URL `exp://127.0.0.1:8081` assumes the default Expo dev server.
  Adjust the port if your server uses a different one.
- The backend must be running for login/transfer flows to succeed.
- testID props were added to key UI elements to support reliable element selection.
