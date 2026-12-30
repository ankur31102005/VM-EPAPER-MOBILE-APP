import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import { notificationManager } from '@services/storage/notificationManager';
import { navigateFromNotification } from '@navigation/navigationRef';

/**
 * Firebase Cloud Messaging integration. Everything is guarded so the app runs
 * fine BEFORE Firebase is configured (native setup lands in the deployment
 * module) — the local notification inbox works regardless.
 */

let initialized = false;

/** Persist an incoming remote message into the local inbox. */
export function storeMessage(
  remoteMessage: FirebaseMessagingTypes.RemoteMessage | null,
): void {
  if (!remoteMessage) return;
  const n = remoteMessage.notification;
  notificationManager.add({
    id: remoteMessage.messageId ?? `${Date.now()}`,
    title: n?.title ?? 'Vidyarthi Mitra ePaper',
    body: n?.body ?? '',
    data: remoteMessage.data as Record<string, string> | undefined,
    receivedAt: Date.now(),
    read: false,
  });
}

/** Request permission, register foreground/open handlers, return the FCM token. */
export async function initMessaging(): Promise<string | undefined> {
  if (initialized) return;
  initialized = true;
  try {
    await messaging().requestPermission();
    const token = await messaging().getToken().catch(() => undefined);

    // Subscribe every install to the broadcast topic. The backend just sends
    // one push to this topic when a new edition is uploaded — no per-device
    // token storage needed.
    await messaging().subscribeToTopic('new_edition').catch(() => {});

    messaging().onMessage(storeMessage);

    messaging().onNotificationOpenedApp(rm => {
      storeMessage(rm);
      navigateFromNotification(rm?.data as Record<string, string> | undefined);
    });

    const initial = await messaging().getInitialNotification();
    if (initial) {
      storeMessage(initial);
      navigateFromNotification(initial.data as Record<string, string> | undefined);
    }

    return token ?? undefined;
  } catch {
    // Firebase not configured yet — safe no-op until Module 10.
    return undefined;
  }
}
