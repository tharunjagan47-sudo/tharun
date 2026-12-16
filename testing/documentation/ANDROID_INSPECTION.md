# Phase 6 — Android Project Inspection

- **Application ID / Package:** `com.simats.diawell123`
- **Application Class:** `com.simats.diawell123.DiawellApplication`
- **Main Activity:** `com.simats.diawell123.MainActivity`
- **Secondary Activity:** `com.simats.diawell123.ui.meds.MedAlarmActivity`
- **Build Variant Tested:** `debug`
- **APK Output Path:** `app/build/outputs/apk/debug/app-debug.apk`
- **SDK Levels:** `minSdk = 24`, `targetSdk = 37`, `versionName = "1.0"`
- **Declared Permissions (`AndroidManifest.xml`):**
  - `INTERNET`, `CAMERA`, `RECORD_AUDIO`, `ACTIVITY_RECOGNITION`, `VIBRATE`
  - `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `USE_EXACT_ALARM`, `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED`
  - `USE_FULL_SCREEN_INTENT`, `SYSTEM_ALERT_WINDOW`, `USE_BIOMETRIC`, `USE_FINGERPRINT`
  - `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`
- **FileProvider Authority:** `${applicationId}.fileprovider`
