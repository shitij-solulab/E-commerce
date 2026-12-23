import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import NotificationBell from "@/components/NotificationBell";
import UserMenu from "@/components/UserMenu";
import { getSession } from "@/lib/session";

// Server Component: reads the session cookie on the server
export default async function AuthControls() {
  const session = await getSession();

  if (!session) {
    return (
      <Link
        href="/login"
        className="ml-1 inline-block rounded-full bg-gray-900 px-5 py-2 text-sm font-semibold text-gray-50 hover:bg-indigo-600"
      >
        Log in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <NotificationBell />
      <UserMenu username={session.username} logoutAction={logoutAction} />
    </div>
  );
}
