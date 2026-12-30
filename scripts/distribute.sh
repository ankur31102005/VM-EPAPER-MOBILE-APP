#!/usr/bin/env bash
#
# Build a release APK and upload it to Firebase App Distribution.
# Usage:   npm run distribute            (uses default release notes)
#          npm run distribute "Fixed the reader crash + new splash"
#
# One-time prerequisites (see FIREBASE_DISTRIBUTION.md):
#   1. A Firebase project with this Android app added (package com.vidyarthimitraepaper)
#   2. firebase CLI login:            npx firebase-tools login
#   3. Set your Firebase App ID:      echo "1:XXXX:android:YYYY" > .firebase-app-id
#      (Firebase Console → Project settings → your Android app → App ID)
#   4. Add the manager's email to a tester group named "managers" in
#      Firebase Console → Run → App Distribution → Testers & Groups
#
set -euo pipefail
cd "$(dirname "$0")/.."

# --- config ---
APP_ID="${FIREBASE_APP_ID:-$(cat .firebase-app-id 2>/dev/null || true)}"
GROUP="${FIREBASE_TESTER_GROUP:-managers}"
NOTES="${1:-New test build}"
APK="android/app/build/outputs/apk/release/app-release.apk"

# Reasonable defaults for the Windows/Android Studio toolchain (override via env).
export JAVA_HOME="${JAVA_HOME:-/c/Program Files/Android/Android Studio/jbr}"

if [ -z "$APP_ID" ]; then
  echo "❌ Firebase App ID not set."
  echo "   Run:  echo \"1:XXXX:android:YYYY\" > .firebase-app-id"
  echo "   (Firebase Console → Project settings → your Android app → App ID)"
  exit 1
fi

echo "▶ Building release APK…"
( cd android && ./gradlew assembleRelease )

if [ ! -f "$APK" ]; then
  echo "❌ APK not found at $APK"
  exit 1
fi

echo "▶ Uploading to Firebase App Distribution (group: $GROUP)…"
npx firebase-tools appdistribution:distribute "$APK" \
  --app "$APP_ID" \
  --groups "$GROUP" \
  --release-notes "$NOTES"

echo "✅ Done. Testers in '$GROUP' will get an update notification."
