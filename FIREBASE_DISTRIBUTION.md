# 📦 Firebase App Distribution — Setup Guide

Manager ko har baar naya APK bhejne ke bajaye: **ek baar install**, phir har update **notification ke saath** apne aap. Version history + (optional) crash reporting bhi.

> Distribution ke liye **google-services.json ki zaroorat nahi** — sirf Firebase project + CLI. (Crashlytics chahiye to Part C dekho.)

---

## Part A — One-time setup (~15 min, sirf ek baar)

### 1. Firebase project banao

1. https://console.firebase.google.com → **Add project** → naam do (e.g. "Vidyarthi Mitra ePaper") → create.
2. Project me **Android app add karo** (Android icon):
   - **Android package name:** `com.vidyarthimitraepaper`  ← (zaroori, exactly yahi)
   - App nickname: kuch bhi
   - **Register app** → (google-services.json download skip kar sakte ho abhi — Part A ke liye zaroori nahi)

### 2. App ID copy karo

Firebase Console → ⚙️ **Project settings** → neeche "Your apps" → Android app → **App ID**
Ye aisा dikhega: `1:123456789:android:abcd1234efgh`

Project folder me ye file banao (terminal me):
```
echo "1:123456789:android:abcd1234efgh" > .firebase-app-id
```
*(apna asli App ID daalo)*

### 3. App Distribution enable + manager ko tester banao

1. Console → left menu **Run → App Distribution** → **Get started**.
2. **Testers & Groups** tab → **Add group** → naam: `managers`
3. Us group me **manager ka email** add karo.

### 4. Firebase CLI login (ek baar)

```
npx firebase-tools login
```
Browser khulega → apne Google account (jisse Firebase banaya) se login.

✅ **Setup done!**

---

## Part B — Har update bhejना (roz/jab bhi changes ho)

Bas ek command:
```
npm run distribute "Naye splash + reader fixes"
```

Ye automatically:
1. Release APK build karta hai
2. Firebase App Distribution pe upload karta hai
3. `managers` group ko **update notification** bhej deta hai

Pehli baar manager ko email aayega → **"App Tester"** app install karega (Firebase ka) → phir se har update wahin dikhega.

> **Tip:** har release pe `android/app/build.gradle` me `versionCode` 1 badha do (4 → 5 → 6…) taaki clean update ho. `versionName` ("1.3") bhi update kar sakte ho.

### Manager ki taraf (unko ye batao)
1. Email me **"Accept invitation"** → Google se sign in
2. **App Tester** app install karo (link email me hota hai)
3. App Tester me → app kholo → **Download** → install
4. Aage har update pe **App Tester me notification** — bas Update dabao ✅

---

## Part C — (Optional) Crashlytics — crash reporting

App me `@react-native-firebase/crashlytics` pehle se hai, bas native wiring karni hai. **Iske liye rebuild lagega.**

### 1. google-services.json daalo
Firebase Console → Project settings → Android app → **google-services.json download** → file yahan rakho:
```
android/app/google-services.json
```

### 2. Gradle me plugins add karo

**`android/build.gradle`** — `dependencies { }` (buildscript) me:
```gradle
classpath("com.google.gms:google-services:4.4.2")
classpath("com.google.firebase:firebase-crashlytics-gradle:3.0.2")
```

**`android/app/build.gradle`** — top pe (baaki `apply plugin` ke saath):
```gradle
apply plugin: "com.google.gms.google-services"
apply plugin: "com.google.firebase.crashlytics"
```

### 3. Rebuild
```
cd android && ./gradlew clean && cd ..
npm run distribute "Crashlytics enabled"
```

Ab crashes Firebase Console → **Crashlytics** me dikhenge.

> ⚠️ google-services.json add karne ke baad hi google-services plugin apply karna — warna build fail hoti hai.

---

## Notes
- **Updates kyun kaam karte hain:** release APK ek hi debug keystore se sign hoti hai (repo me `android/app/debug.keystore`) — signature consistent, isliye install-over-install (update) chalta hai. Is keystore ko mat badalna.
- **APK size** ~80MB — Firebase App Distribution ke liye theek hai.
- **CI/CD:** baad me GitHub Actions se auto-distribute kar sakte ho (`FIREBASE_TOKEN` use karke) — abhi manual command hi kaafi hai.
