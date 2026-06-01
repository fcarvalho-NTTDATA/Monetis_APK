# MONETIS Android

Android app built with **React Native / Expo** that replicates the [MONETIS](https://monetis-delta.vercel.app/) banking test platform — same screens, same REST API, same flows.

---

## Screenshots

| Home | Login | Dashboard | Accounts |
|------|-------|-----------|----------|
| Landing page with features | Email + password auth | Balance overview & quick actions | Create accounts & view IBANs |

---

## Features

| Screen | Description |
|--------|-------------|
| **Home** | Landing page — hero, 4 feature cards, CTA |
| **Login** | Authenticates against the MONETIS server via JWT |
| **Register** | Multi-section form (personal info, address, security) with ISO-2 country codes |
| **Dashboard** | Total balance, 10-day stats, expenses/income, quick-action shortcuts |
| **Transfer** | Multi-step flow — external IBAN or own account (Details → Confirmation → Success) |
| **Payments** | Multi-step flow — entity, reference, category, amount |
| **Transactions** | Full history with search and type filters, pull-to-refresh |
| **Accounts** | Real IBANs from server, create new accounts, refresh balances |
| **Settings** | View profile, change password, delete account |

---

## Tech Stack

- **React Native 0.76** + **Expo SDK 52**
- **React Navigation** — Stack + Bottom Tabs
- **AsyncStorage** — session persistence (JWT + local transaction cache)
- **REST API** — [monetis-delta.vercel.app](https://monetis-delta.vercel.app/) (JWT Cookie auth)

---

## API Endpoints Used

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/users/register` | Create account |
| `POST` | `/api/auth/login` | Login → returns JWT |
| `GET`  | `/api/users/data` | Accounts + balances + transaction history |
| `POST` | `/api/account/create` | Create new bank account |
| `POST` | `/api/account/transfer` | Transfer to external IBAN |
| `POST` | `/api/account/topup` | Transfer between own accounts |
| `POST` | `/api/account/payment` | Make a payment |
| `DELETE` | `/api/users/deleteAccount` | Delete user and all data |

Authentication via `Cookie: token=<jwt>` on all authenticated requests.

---

## Build

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| Java JDK | 21 |
| Android SDK | API 34+ |
| Expo CLI | latest |

### Install dependencies

```bash
npm install
```

### Generate native Android project

```bash
npx expo prebuild --platform android
```

### Bundle JavaScript

```bash
npx expo export --platform android
# Then copy the bundle:
cp dist/_expo/static/js/android/*.hbc android/app/src/main/assets/index.android.bundle
```

### Build APK

```bash
cd android
./gradlew assembleDebug
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`

### Install on emulator / device

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Project Structure

```
src/
├── api/
│   └── monetisApi.js       # All REST API calls
├── context/
│   └── AuthContext.js      # Global state — auth, accounts, transactions
├── screens/
│   ├── HomeScreen.js
│   ├── LoginScreen.js
│   ├── RegisterScreen.js
│   ├── DashboardScreen.js
│   ├── TransferScreen.js
│   ├── PaymentsScreen.js
│   ├── TransactionsScreen.js
│   ├── AccountsScreen.js
│   └── SettingsScreen.js
├── components/
│   └── Header.js
└── theme.js                # Colour palette (primary: #1D4ED8)
```

---

## Notes

- **Passwords** are stored in plain text in AsyncStorage for session restoration — this app is a **test platform**, not for production use.
- The APK is a debug build; for a release build a signing keystore is required.
- Transaction history is cached locally in AsyncStorage as the API has no GET history endpoint.
