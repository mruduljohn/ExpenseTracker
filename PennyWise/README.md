# PennyWise

A beautiful and intuitive expense tracker app built with React Native for Android.

## Features

- **Dashboard** - Overview of total balance, expenses, and income with a beautiful gradient card
- **SMS Transactions** - Automatically parse bank SMS to track transactions
- **Add Transaction** - Easily add expenses or income with category selection
- **Categories** - View spending breakdown by category with progress bars
- **Analytics** - Visualize spending trends with charts and top spending categories
- **Settings** - Manage account, notifications, appearance, and privacy settings

## Tech Stack

- React Native 0.83
- TypeScript
- React Navigation (Bottom Tabs)
- React Native Linear Gradient
- React Native Safe Area Context
- React Native Gesture Handler
- React Native Reanimated

## Getting Started

### Prerequisites

- Node.js >= 18
- Java Development Kit (JDK) 17
- Android Studio with Android SDK
- React Native CLI

### Installation

1. Install dependencies:
```bash
cd PennyWise
npm install
```

2. Start Metro bundler:
```bash
npm start
```

3. Run on Android:
```bash
npm run android
```

## Project Structure

```
src/
├── components/       # Reusable UI components
├── navigation/       # Navigation configuration
├── screens/          # App screens
├── theme/            # Theme configuration
├── types/            # TypeScript types
└── utils/            # Utilities and mock data
```

## Screens

1. **Dashboard** - Balance card, quick actions, recent transactions
2. **SMS Transactions** - Parsed bank SMS with categories
3. **Add Transaction** - Form with amount, category, date, notes
4. **Categories** - Expense/income breakdown with progress bars
5. **Analytics** - Charts and spending trends
6. **Settings** - Profile and app preferences

## Theme Support

The app supports both light and dark themes, automatically adapting to system preferences.

## License

MIT
