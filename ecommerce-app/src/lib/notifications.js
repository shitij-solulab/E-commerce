import "server-only";
import { readCollection, updateDb } from "@/lib/db";

// notification: { id, userId, orderId, status, read, createdAt }
// Created when an admin changes the status of a customer's order.

const MAX_SHOWN = 20;

// The user's latest notifications (newest first) and how many are unread
export async function getNotifications(userId) {
  const all = await readCollection("notifications");
  const mine = all.filter((n) => n.userId === userId).toReversed();
  return { notifications: mine.slice(0, MAX_SHOWN), unreadCount: mine.filter((n) => !n.read).length };
}

export function addOrderNotification({ userId, orderId, status }) {
  return updateDb((db) => {
    const id = (db.notifications.at(-1)?.id ?? 0) + 1;
    db.notifications.push({ id, userId, orderId, status, read: false, createdAt: new Date().toISOString() });
  });
}

export function markAllRead(userId) {
  return updateDb((db) => {
    for (const notification of db.notifications) {
      if (notification.userId === userId) notification.read = true;
    }
  });
}
