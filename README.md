# Weide (Pasture): Swiss animal-welfare label guide

A pocket reference for Coop, Migros and specialty shops. Pick an animal, and a small 3D
pasture shows how animals under each label tier live (open meadow, pasture, barn with yard,
indoors). Tiers follow the STS Label-Kompass by Swiss Animal Protection (checked 5 Dec 2026).

- `src/data.js` – labels, tiers per animal, rules and caveats (edit here when ratings change)
- `src/scene.js` – Three.js scene: per-animal worlds, low-poly animals, tier enclosures
- `src/main.js` – 2D overlay: animal picker, search, shop filter, tier zones, label detail

## Run
    npm install
    npm run dev        # or: npx vite

## Build the Android APK (Capacitor)
    npx vite build
    npm i @capacitor/core @capacitor/cli @capacitor/android
    npx cap add android
    npx cap sync android
    npx cap open android   # build the APK in Android Studio (Build > Build APK)

## German UI
All text is Swiss Standard German (ss instead of ß). Fonts (Fredoka, Nunito) are bundled via @fontsource, so the app works offline.

## Android project
The Capacitor Android project is already in `android/` (compileSdk 36, minSdk 24).
To build a debug APK on a machine with the Android SDK:
    npm install && npx vite build && npx cap sync android
    cd android && ./gradlew assembleDebug
    # APK: android/app/build/outputs/apk/debug/app-debug.apk
