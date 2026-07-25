# Android APK Downloads Directory

Place built `fundnest.apk` files in this directory (`apps/landing/public/assets/downloads/fundnest.apk`).

When users click **"Download for Android"** or **"Download App"** on the landing page, the browser serves and downloads `/assets/downloads/fundnest.apk` directly onto their mobile device.

To build the APK:
1. Run Expo EAS build: `eas build -p android --profile preview` or `eas build -p android --profile preview --local`
2. Or build native APK with Android Studio / Gradle: `./gradlew assembleRelease` inside `apps/mobile-app/android`
3. Copy the resulting `.apk` to this folder as `fundnest.apk`.
