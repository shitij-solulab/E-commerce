import { authError } from "@/lib/api";
import { getNotifications, markAllRead } from "@/lib/notifications";
import { getSession } from "@/lib/session";

// GET   /api/notifications -> { notifications, unreadCount }  (login)
// PATCH /api/notifications -> { notifications, unreadCount }  (login: marks all as read)

export async function GET() {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  return Response.json(await getNotifications(session.userId));
}

export async function PATCH() {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  await markAllRead(session.userId);
  return Response.json(await getNotifications(session.userId));
}
