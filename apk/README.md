# APK Folder

This folder is reserved for the **actual release APK** generated for SkillStreak.

## Important
- Do **not** commit a fake/placeholder APK.
- Add the real `.apk` here only after a successful build.

## Build (EAS / Expo)
Run from `../Source-Code`:

```bash
npm install
npx eas-cli@latest build -p android --profile preview
```

After the build completes, download the generated APK and place it in this folder using a clear name, for example:

```text
SkillStreak-v1.0.0-preview.apk
```

## Notes
- Make sure Android package/signing/build profile settings are configured before building.
- If you use a different EAS profile (e.g. `production`), update this file accordingly.
