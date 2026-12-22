# Setup / Build Instructions (SkillStreak)

This folder contains setup notes for running and building the SkillStreak Expo React Native app.

## Prerequisites
- Node.js (LTS recommended)
- npm
- Expo CLI (via `npx expo ...`)
- Android Studio / emulator (for Android) or Expo Go / dev build on device

## Install & Run (Development)
From the repository root:

```bash
cd Source-Code
npm install
npm start
```

Then run:
- `npm run android` (Android emulator/device)
- `npm run web` (web preview)
- `npm run ios` (macOS only)

## Tests
From `Source-Code/`:

```bash
npm test -- --runInBand
```

## Build APK (actual release artifact)
Use EAS from `Source-Code/`:

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Download the resulting APK and place it in `../apk/` (do not use fake APK files).

## Project Paths (after repo organization)
- App source: `../Source-Code`
- Expo assets (icons/splash): `../Source-Code/assets`
- Presentation assets (screenshots/docs media): `../assets`
