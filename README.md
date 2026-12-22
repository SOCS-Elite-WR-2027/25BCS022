# SkillStreak – College Repository

This repository is organized for the college submission structure.

## Repository Structure

```text
.
├── Source-Code/      # Complete Expo React Native SkillStreak application (run commands here)
├── apk/              # Release APK output (add actual built APK here)
├── assets/           # Project presentation assets (screenshots, poster, demo media)
├── setup/            # Setup/build instructions and environment notes
├── test-application/ # Test application workspace (kept as provided)
├── Common-Template/  # Common template resources (kept as provided)
└── README.md
```

## SkillStreak App

- App source: `Source-Code/`
- Main entry: `Source-Code/App.js`
- Expo config: `Source-Code/app.json`
- Tests: `Source-Code/__tests__/`

## Run the App

```bash
cd Source-Code
npm install
npm start
```

Useful commands (from `Source-Code/`):

```bash
npm run android
npm run ios
npm run web
npm test
```

## Notes

- The actual release APK is **not** included yet. Build it with EAS/Expo build flow and place the generated `.apk` in `apk/`.
- `Common-Template/` and `test-application/` were not modified during organization.
