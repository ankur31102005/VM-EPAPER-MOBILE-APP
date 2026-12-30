# 🔔 Push Notifications — New Edition

App har install ko FCM **topic `new_edition`** pe subscribe karta hai. Notification bhejne ke liye bas **is topic pe ek push** bhejo — sabke phone pe aa jayegi. Koi per-device token store karne ki zaroorat nahi.

---

## A) Abhi test karo (bina code — Firebase Console se)

1. https://console.firebase.google.com → project **vidyarthi-mitra-epaper**
2. Left menu → **Run → Messaging** (Cloud Messaging)
3. **Create your first campaign** → **Firebase Notification messages**
4. Title: `New ePaper Available 📰`  ·  Text: `Aaj ka edition padho`
5. **Next** → Target → **Topic** → `new_edition`
6. **Review → Publish**

→ Jitne phone me app (v1.9+) installed hai, sabpe notification aa jayegi. ✅
*(Testing ke liye ye sabse fast tareeka hai.)*

---

## B) Automatic — jab admin edition upload kare (backend code)

Edition upload hone ke baad, backend **topic `new_edition`** pe FCM bheje.

> ⚠️ Purani "server key" API (June 2024 me) band ho gayi. Ab **Firebase Admin SDK** ya **HTTP v1 API** use karo (dono service-account key se chalte hain).

### Step 1: Service account key lo (ek baar)
Firebase Console → ⚙️ **Project settings → Service accounts → Generate new private key** → JSON file download → backend server pe safe rakho (git me mat daalo).

### Step 2: Upload ke baad ye code chalao

**Node.js (Firebase Admin SDK):**
```js
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

// Call this AFTER a new edition is saved:
async function notifyNewEdition(date) {
  await admin.messaging().send({
    topic: 'new_edition',
    notification: {
      title: 'New ePaper Available 📰',
      body: 'Aaj ka edition ab padhne ke liye taiyaar hai',
    },
    data: { type: 'edition', date: String(date) }, // optional: deep-link data
    android: { priority: 'high', notification: { channelId: 'default' } },
  });
}
```

**PHP (HTTP v1 API):** — agar website PHP me hai
```php
// 1) OAuth token banao service account se (google/apiclient library),
//    scope: https://www.googleapis.com/auth/firebase.messaging
// 2) POST to:
//    https://fcm.googleapis.com/v1/projects/vidyarthi-mitra-epaper/messages:send
$payload = [
  "message" => [
    "topic" => "new_edition",
    "notification" => [
      "title" => "New ePaper Available 📰",
      "body"  => "Aaj ka edition ab padhne ke liye taiyaar hai"
    ],
    "data" => [ "type" => "edition", "date" => $date ]
  ]
];
// header: Authorization: Bearer <oauth_token>, Content-Type: application/json
```

---

## Kaam kaise karta hai (flow)
```
Admin edition upload kare
        ↓
Backend → FCM topic "new_edition" pe push bheje  (A: manual / B: automatic)
        ↓
Sabke phone (v1.9+) pe notification 🔔
        ↓
Tap → app khule (data se seedha edition pe le ja sakte hain — optional)
```

## Notes
- Notification tabhi aayegi jab user ne app me **notification permission "Allow"** kiya ho (Android 13+ me pehli baar puchta hai).
- App band ho tab bhi notification aati hai (background handler set hai).
- Ek hi topic pe bhejना kaafi hai — naye users apne aap subscribe ho jaate hain.
