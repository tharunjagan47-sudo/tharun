# Appium Android Testing Guide (`diawell123`)

## Prerequisites
1. Build Debug APK cleanly: `./gradlew.bat assembleDebug` (produces `app/build/outputs/apk/debug/app-debug.apk`).
2. Attach a physical Android device via USB debugging or launch an x86_64 Android AVD emulator (`adb devices` must list an online `device`).
3. Start Appium server (`npx appium --relaxed-security` on `http://127.0.0.1:4723`) with `appium-uiautomator2-driver` installed.
4. Forward local XAMPP/FastAPI ports over USB if testing on hardware: `adb reverse tcp:8080 tcp:80` / `adb reverse tcp:8000 tcp:8000`.

## Behavior When Unattached
- `scripts/run-android-suite.js` (`npm run test:android`) inspects `adb devices` automatically.
- If `0` devices are connected, all `82` Android cases (`AND-001`..`AND-082`) are recorded honestly as **`BLOCKED`** inside `reports/json/android-results.json` rather than fabricating passes.
