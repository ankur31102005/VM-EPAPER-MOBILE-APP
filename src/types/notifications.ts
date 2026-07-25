/** A received push/local notification, stored on-device. */
export interface AppNotification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  receivedAt: number;
  read: boolean;
}
