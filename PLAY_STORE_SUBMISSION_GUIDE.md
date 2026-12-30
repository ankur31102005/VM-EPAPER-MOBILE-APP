# 🚀 Google Play Store Submission Guide — Vidyarthi Mitra ePaper

Complete step-by-step guide for building and submitting the **Vidyarthi Mitra ePaper** Android app to the **Google Play Store**.

---

## 📋 App Specifications & Pre-requisites

| Parameter | Configured Value |
| :--- | :--- |
| **Package Name / Application ID** | `com.vidyarthimitraepaper` |
| **Version Code** | `13` *(Must increment by 1 for each new release)* |
| **Version Name** | `2.2.0` |
| **Target SDK** | `36` *(Complies with Google Play 34+ policy)* |
| **Min SDK** | `23` *(Android 6.0 Marshmallow)* |
| **Upload Keystore** | `android/upload-keystore.jks` |
| **Keystore Alias** | `vidyarthimitra` |

---

## 🔑 STEP 1: Register Keystore Fingerprints in Firebase Console

Before releasing on Play Store, ensure FCM Push Notifications & Crashlytics work properly in production:

1. Open [Firebase Console](https://console.firebase.google.com/).
2. Select your project **Vidyarthi Mitra ePaper**.
3. Go to ⚙️ **Project settings** -> **Your apps** -> **com.vidyarthimitraepaper**.
4. Click **Add fingerprint** and add BOTH:
   - **SHA-1:** `9E:EB:F8:87:13:DF:BD:62:79:1F:94:BA:8E:1C:BA:F1:EA:E2:07:61`
   - **SHA-256:** `1C:6A:0E:9B:C0:18:B2:B4:CF:FF:44:DD:0B:3A:14:6D:9A:52:38:D0:25:28:75:13:FF:A4:2B:51:65:D6:29:49`

*(Note: After uploading your first bundle to Google Play Console, copy the Play App Signing SHA-1 / SHA-256 fingerprints from Play Console -> Setup -> App Integrity into Firebase as well).*

---

## 📦 STEP 2: Generate Release Android App Bundle (.aab)

Google Play Store requires an **Android App Bundle (.aab)** instead of an APK.

Run the following command from the root directory:

```bash
npm run bundle:android
```

Or manually:
```bash
cd android
./gradlew bundleRelease
```

### Bundle Output Path:
`android/app/build/outputs/bundle/release/app-release.aab`

---

## 🏛️ STEP 3: Google Play Console Submission Flow

### 1. Create App on Play Console
1. Log in to [Google Play Console](https://play.google.com/console).
2. Click **Create app** (top right).
3. Fill out:
   - **App name:** `Vidyarthi Mitra ePaper`
   - **Default language:** English (en-US)
   - **App or Game:** App
   - **Free or Paid:** Free
4. Accept Developer Declarations & US Export laws, then click **Create app**.

---

### 2. Main Store Listing Configuration
Navigate to **Grow -> Store presence -> Main store listing**:

- **App details:**
  - **App name:** `Vidyarthi Mitra ePaper`
  - **Short description (Max 80 chars):** *Read latest ePaper editions, breaking news, educational updates, and offline PDFs.*
  - **Full description:** *Official Vidyarthi Mitra ePaper application providing daily digital newspaper editions, category news, offline downloads, bookmarks, and instant notification alerts for students and readers.*
- **Graphics & Media Assets:**
  - **App Icon:** 512 x 512 px (PNG format, max 1024KB).
  - **Feature Graphic:** 1024 x 500 px (PNG/JPEG format, max 15MB).
  - **Phone Screenshots:** Upload at least 2 screenshots (16:9 or 9:16 aspect ratio).
- **Categorization:**
  - **App Category:** News & Magazines (or Education).
  - **Store Listing Contact Details:** Email address for user support.

---

### 3. Policy & Compliance Questionnaire
Navigate to **Policy -> App content** and complete all required sections:

1. **Privacy Policy:**
   - Provide your Privacy Policy URL (e.g. `https://vidyarthimitra.com/privacy-policy`).
2. **App Access:**
   - Select *"All functionality is available without special access restrictions"*.
3. **Ads:**
   - Select whether your app contains ads (e.g., *"No, my app does not contain ads"*).
4. **Content Rating (IARC):**
   - Fill out questionnaire -> Select *News / Educational* -> Calculate rating -> Apply.
5. **Target Audience and Content:**
   - Select Target Age (e.g. 13+, 18+).
6. **Data Safety:**
   - **Data Collected:**
     - Device & other IDs (for Analytics & FCM Push Notifications).
     - App info & performance (Crash logs via Crashlytics).
   - **Data handling:**
     - Data is transferred over an encrypted connection (HTTPS).
     - Data deletion mechanism available.

---

### 4. Create Release & Upload .aab

#### Recommended Path: Internal Testing first
1. Navigate to **Testing -> Internal testing**.
2. Click **Create new release**.
3. Drag & drop `android/app/build/outputs/bundle/release/app-release.aab`.
4. Enter Release Notes (e.g., *Initial release 2.2.0 - ePaper reader, offline downloads, and live news notifications.*).
5. Save & Review Release.
6. Add email addresses of internal testers -> Share opt-in link to test on real devices.

#### Promote to Production
Once verified in internal testing:
1. Go to **Testing -> Internal testing** -> Click **Promote release -> Production**.
2. Review release details and click **Start rollout to Production**.
3. Google will review the app (usually 24–48 hours for initial release). Once approved, it goes live on the Google Play Store! 🎉
