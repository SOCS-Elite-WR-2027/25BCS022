# SkillStreak — Creative Skill Progress Tracking Application

**Tagline:** Practice. Capture. Compare. Grow.

SkillStreak is a React Native (Expo) creative practice journal that helps learners record practice sessions for skills such as **guitar, drawing, photography, singing, and dancing** using audio, video, or photo samples, organize them into a dated timeline, compare earlier and newer work of the same skill, and complete short self-reviews.

> SkillStreak focuses strictly on **recording, comparing, and reflecting**. It does not generate automated learning plans or teach skills automatically.

---

## Project Structure

```text
SkillStreak/
├── App.js
├── app.json
├── babel.config.js
├── jest.config.js
├── __tests__/
│   └── progressUtils.test.js
└── src/
    ├── theme/theme.js
    ├── components/
    │   ├── AppButton.js
    │   ├── AppTextInput.js
    │   ├── EmptyState.js
    │   ├── FilterChip.js
    │   ├── MediaPreview.js
    │   ├── SessionCard.js
    │   └── index.js
    ├── context/
    │   ├── AuthContext.js
    │   └── PracticeContext.js
    ├── navigation/
    │   ├── AuthStack.js
    │   ├── AppStack.js
    │   └── RootNavigator.js
    ├── screens/
    │   ├── WelcomeScreen.js
    │   ├── LoginScreen.js
    │   ├── RegisterScreen.js
    │   ├── HomeScreen.js
    │   ├── PracticeListScreen.js
    │   ├── AddSessionScreen.js
    │   ├── ProgressTimelineScreen.js
    │   ├── SessionDetailScreen.js
    │   ├── SelfReviewScreen.js
    │   ├── CompareProgressScreen.js
    │   └── MySkillsScreen.js
    └── utils/
        ├── mediaUtils.js
        ├── progressUtils.js
        ├── sampleSessions.js
        ├── storageKeys.js
        └── validation.js
```

---

## Prototype Storage & Auth Disclaimer

- **Local Authentication (`AuthContext.js`)**: Accounts and active login sessions are stored locally in `AsyncStorage` purely for prototype purposes. This is **not** secure production authentication (no backend, no secure token exchange, no salted password hashing).
- **Per-User Practice Journal (`PracticeContext.js`)**: Sessions are stored under `@skillstreak/sessions:<userId>`. New users start with an **empty journal**. The six records in `src/utils/sampleSessions.js` are clearly marked demonstration data and can only be viewed in the read-only **Demo** preview modal.
- **Local Media References**: Selected photo, video, and audio URIs remain on the device. They are **not** permanent cloud backups; moving or deleting source files on the device can make previews unavailable (handled gracefully by `MediaPreview`).

---

## Running the App & Tests

```bash
cd SkillStreak
npm start          # Start Expo dev server
npm run android    # Open on Android emulator / device
npm run ios        # Open on iOS simulator (macOS)
npm run web        # Open in browser
npm test           # Run Jest unit tests
```
