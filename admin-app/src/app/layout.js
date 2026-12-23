import { Suspense } from "react";
import { Geist } from "next/font/google";
import { logoutAction } from "@/app/actions";
import AdminNav from "@/components/AdminNav";
import { APP_NAME } from "@/config";
import { getAdmin } from "@/lib/session";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  robots: { index: false, follow: false }, // the admin panel must never show up in search
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: browser extensions often add attributes
    // to <html>/<body>; this only silences warnings on these two tags.
    <html lang="en" className={`${geistSans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full bg-gray-50 font-sans text-gray-900" suppressHydrationWarning>
        {/* Reads the session cookie, so it streams in; logged-out visitors see no sidebar */}
        <Suspense fallback={null}>
          <Sidebar />
        </Suspense>
        <main className="min-w-0 flex-1 px-4 py-10 sm:px-8">{children}</main>
      </body>
    </html>
  );
}

async function Sidebar() {
  const admin = await getAdmin();
  if (!admin) return null;

  return (
    <aside className="flex w-56 shrink-0 flex-col bg-gray-900 p-4 text-white">
      <p className="px-3 text-lg font-bold">{APP_NAME}</p>
      <nav aria-label="Admin" className="mt-8 flex-1">
        <AdminNav />
      </nav>
      <div className="border-t border-gray-800 px-3 pt-4 text-sm">
        <p className="text-gray-400">Signed in as</p>
        <p className="font-medium">{admin.username}</p>
        <form action={logoutAction}>
          <button type="submit" className="mt-3 text-gray-300 hover:text-white">
            Log out
          </button>
        </form>
      </div>
    </aside>
  );
}
