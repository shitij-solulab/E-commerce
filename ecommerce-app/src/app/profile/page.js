import { Suspense } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import AddressBook from "@/components/AddressBook";
import ProfileEditor from "@/components/ProfileEditor";
import { getAddresses, MAX_ADDRESSES } from "@/lib/addresses";
import { getProfile } from "@/lib/profiles";
import { requireSession } from "@/lib/session";

export const metadata = {
  title: "My Profile",
};

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
      <Suspense fallback={<div className="mt-8 h-72 animate-pulse rounded-xl bg-gray-100" />}>
        <ProfileDetails />
      </Suspense>
    </div>
  );
}

async function ProfileDetails() {
  const session = await requireSession("/profile");
  const [profile, addresses] = await Promise.all([getProfile(session.userId), getAddresses(session.userId)]);

  if (!profile) {
    return <p className="mt-8 text-gray-600">We couldn&apos;t find your account details.</p>;
  }

  const initials = profile.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <>
      <section className="mt-8 rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold uppercase text-indigo-700"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div>
            <p className="text-xl font-semibold capitalize text-gray-900">{profile.fullName}</p>
            <p className="text-sm text-gray-500">@{profile.username}</p>
          </div>
        </div>

        <ProfileEditor profile={profile} />

        <div className="mt-8 flex flex-wrap gap-3 border-t border-gray-200 pt-6">
          <Link
            href="/orders"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            My Orders
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Log out
            </button>
          </form>
        </div>
      </section>
      <AddressBook initialAddresses={addresses} maxAddresses={MAX_ADDRESSES} />
    </>
  );
}
