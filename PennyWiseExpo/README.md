# PennyWise - Expense Tracker

A modern expense tracking app built with React Native and Expo. Track your expenses, analyze spending patterns, and manage your finances with ease.

## Features

### Core Features
- **Dashboard** - Overview of balance, income, and expenses
- **Transaction Tracking** - View, search, and filter transactions
- **Transaction Details** - Tap any transaction to see full details including:
  - Original SMS message
  - Toggle expense/income type
  - Add custom tags
  - Attach images/receipts
  - Add notes
  - Link transactions as refunds (full or partial)
- **Refund Linking** - Connect refund transactions to their original purchases
- **SMS Sync** - Automatic transaction detection from bank SMS

### Analytics & Insights
- **Safe to Spend** - Daily spending limit based on remaining budget
- **Pie Chart** - Visual category breakdown
- **Monthly Trend** - Income vs Expense bar chart over 6 months
- **Category Analysis** - Top spending categories with progress bars
- **Financial Health Score** - Overall financial wellness metric
- **Smart Insights** - Spending alerts and savings achievements

### Budget Management
- **Set Total Budget** - Monthly spending limit
- **Category Budgets** - Individual limits per category
- **Budget Progress** - Track how much budget is used
- **Days Remaining** - Shows days left in the month

### UI/UX
- **Smooth Animations** - Fluid transitions powered by Reanimated 2
- **Dark/Light Mode** - System-aware theme switching
- **Clean Navigation** - Icon-only bottom tab bar
- **Modern Design** - Gradient accents, cards, and intuitive layout

## Quick Start

```bash
# Navigate to project
cd PennyWiseExpo

# Install dependencies
npm install

# Start on web
npm run web
```

The app will open at `http://localhost:8081`

## Running Options

| Platform | Command |
|----------|---------|
| Web | `npm run web` |
| iOS Simulator | `npm run ios` |
| Android Emulator | `npm run android` |
| Expo Go | `npm start` (scan QR) |

## Project Structure

```
src/
├── components/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── ProgressBar.tsx
│   ├── TabFilter.tsx
│   ├── TransactionDetailModal.tsx
│   └── BudgetModal.tsx
├── context/
│   └── AppContext.tsx          # Global state management
├── navigation/
│   └── TabNavigator.tsx
├── screens/
│   ├── DashboardScreen.tsx
│   ├── TransactionsScreen.tsx
│   ├── AddTransactionScreen.tsx
│   ├── AnalyticsScreen.tsx
│   ├── CategoriesScreen.tsx
│   └── SettingsScreen.tsx
├── services/
│   └── storage.ts              # AsyncStorage persistence
├── theme/
│   ├── colors.ts
│   ├── typography.ts
│   └── spacing.ts
├── types/
│   └── index.ts
└── utils/
    └── mockData.ts             # Initial seed data
```

## Tech Stack

- React Native 0.81
- Expo SDK 54
- React Navigation 7
- React Native Reanimated 4
- React Native SVG
- expo-linear-gradient
- expo-image-picker
- @expo/vector-icons (Feather)
- @react-native-async-storage/async-storage
- TypeScript

## Data Storage

All data is persisted locally using AsyncStorage:
- Transactions
- Budget settings
- User preferences
- App settings (dark mode, notifications, etc.)

Data can be exported as JSON from Settings > Export Data.

## Key Interactions

### View Transaction Details
Tap any transaction to open the detail modal where you can:
- See the original SMS text
- Toggle between expense/income
- Add tags for better categorization
- Attach receipt images
- Add personal notes

### Set Budget
1. Go to Analytics tab
2. Tap the target icon in header
3. Set total monthly budget
4. Optionally set per-category limits
5. Save to see Safe to Spend calculation

### Theme Toggle
Go to Settings > Dark Mode toggle

## Building APK (Android)

### Prerequisites
- Node.js 18+
- EAS CLI: `npm install -g eas-cli`
- Expo account (free): Sign up at https://expo.dev

### Quick APK Build

```bash
# Login to Expo
eas login

# Configure build (first time only)
eas build:configure

# Build APK for testing
eas build -p android --profile preview
```

### Build Profiles

Add these to `eas.json` for different build types:

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### Local APK Build (No Expo Account)

```bash
# Install dependencies
npm install

# Generate native Android project
npx expo prebuild --platform android

# Build APK locally (requires Android Studio & SDK)
cd android
./gradlew assembleRelease

# APK location: android/app/build/outputs/apk/release/
```

### Development Build

For testing native features like SMS access:

```bash
# Create development build
eas build -p android --profile development

# Install on device and run
npx expo start --dev-client
```

## Troubleshooting

### Reanimated Worklets Mismatch Error

If you see "runtime not ready" or worklets version mismatch on Android:

```bash
# Clear all caches and rebuild
npx expo start --clear
cd android && ./gradlew clean && cd ..

# If using EAS, trigger fresh build
eas build -p android --clear-cache
```

Make sure `babel.config.js` exists with Reanimated plugin:

```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

### Other Issues

```bash
# Clear metro cache
npx expo start --clear

# Different port
npx expo start --web --port 8082

# Install web deps if missing
npx expo install react-native-web react-dom @expo/metro-runtime

# Reset node modules
rm -rf node_modules && npm install
```

## Notes

- Uses mock data for demonstration
- SMS tracking requires native Android build
- Charts use react-native-svg for web compatibility
- Refund linking allows tracking returns and partial refunds
