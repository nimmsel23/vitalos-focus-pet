# VitalOS Focus Pet for Android

This debug-only launcher opens a VitalOS Shell through Android Browser Helper. The package ID is `at.vitalos.focuspet.debug`. Choose the Shell at build time.

From this directory, with JDK 21 and Android SDK 36:

```sh
./gradlew --no-daemon --max-workers=1 -PfocusPetShellUrl=https://vitalos.web.app/ assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n at.vitalos.focuspet.debug/com.google.androidbrowserhelper.trusted.LauncherActivity
```

The example targets the private VitalOS Hosting site. Use the intended pilot Shell URL for the device trial. Check the browser launch first. A fullscreen TWA requires the exact origin to serve a Digital Asset Links statement for this package and the APK signing certificate. Use Gradle's `signingReport` task with the same Shell URL property to obtain the debug SHA-256 fingerprint. The launcher can fall back to a Custom Tab without that association.

The Android intervention and workout completion bridge are the next build step. This launcher currently provides the Shell launch path.
