# SkillStreak â€” Creative Skill Progress Tracking Application

**Tagline:** Practice. Capture. Compare. Grow.

SkillStreak is a React Native (Expo) creative practice journal that helps learners record practice sessions for skills such as **guitar, drawing, photography, singing, and dancing** using audio, video, or photo samples, organize them into a dated timeline, compare earlier and newer work of the same skill, and complete short self-reviews.

> SkillStreak focuses strictly on **recording, comparing, and reflecting**. It does not generate automated learning plans or teach skills automatically.

---

## Project Structure

```text
Source-Code/
â”œâ”€â”€ App.js
â”œâ”€â”€ app.json
â”œâ”€â”€ babel.config.js
â”œâ”€â”€ jest.config.js
â”œâ”€â”€ __tests__/
â”‚   â””â”€â”€ progressUtils.test.js
â””â”€â”€ src/
    â”œâ”€â”€ theme/theme.js
    â”œâ”€â”€ components/
    â”‚   â”œâ”€â”€ AppButton.js
    â”‚   â”œâ”€â”€ AppTextInput.js
    â”‚   â”œâ”€â”€ EmptyState.js
    â”‚   â”œâ”€â”€ FilterChip.js
    â”‚   â”œâ”€â”€ MediaPreview.js
    â”‚   â”œâ”€â”€ SessionCard.js
    â”‚   â””â”€â”€ index.js
    â”œâ”€â”€ context/
    â”‚   â”œâ”€â”€ AuthContext.js
    â”‚   â””â”€â”€ PracticeContext.js
    â”œâ”€â”€ navigation/
    â”‚   â”œâ”€â”€ AuthStack.js
    â”‚   â”œâ”€â”€ AppStack.js
    â”‚   â””â”€â”€ RootNavigator.js
    â”œâ”€â”€ screens/
    â”‚   â”œâ”€â”€ WelcomeScreen.js
    â”‚   â”œâ”€â”€ LoginScreen.js
    â”‚   â”œâ”€â”€ RegisterScreen.js
    â”‚   â”œâ”€â”€ HomeScreen.js
    â”‚   â”œâ”€â”€ PracticeListScreen.js
    â”‚   â”œâ”€â”€ AddSessionScreen.js
    â”‚   â”œâ”€â”€ ProgressTimelineScreen.js
    â”‚   â”œâ”€â”€ SessionDetailScreen.js
    â”‚   â”œâ”€â”€ SelfReviewScreen.js
    â”‚   â”œâ”€â”€ CompareProgressScreen.js
    â”‚   â””â”€â”€ MySkillsScreen.js
    â””â”€â”€ utils/
        â”œâ”€â”€ mediaUtils.js
        â”œâ”€â”€ progressUtils.js
        â”œâ”€â”€ sampleSessions.js
        â”œâ”€â”€ storageKeys.js
        â””â”€â”€ validation.js
```

---

## Prototype Storage & Auth Disclaimer

- **Local Authentication (`AuthContext.js`)**: Accounts and active login sessions are stored locally in `AsyncStorage` purely for prototype purposes. This is **not** secure production authentication (no backend, no secure token exchange, no salted password hashing).
- **Per-User Practice Journal (`PracticeContext.js`)**: Sessions are stored under `@skillstreak/sessions:<userId>`. New users start with an **empty journal**. The six records in `src/utils/sampleSessions.js` are clearly marked demonstration data and can only be viewed in the read-only **Demo** preview modal.
- **Local Media References**: Selected photo, video, and audio URIs remain on the device. They are **not** permanent cloud backups; moving or deleting source files on the device can make previews unavailable (handled gracefully by `MediaPreview`).

---

## Running the App & Tests

```bash
cd Source-Code
npm start          # Start Expo dev server
npm run android    # Open on Android emulator / device
npm run ios        # Open on iOS simulator (macOS)
npm run web        # Open in browser
npm test           # Run Jest unit tests
```

