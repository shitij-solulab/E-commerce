import Link from "next/link";
import Logo from "@/components/Logo";
import { NAV_LINKS, SITE_NAME, SITE_TAGLINE } from "@/config/site";

// Cached so the footer can be prerendered: Next.js 16 does not allow
// reading the current time during prerendering without it.
async function getCurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export default async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <Logo className="text-lg" />
          <p className="mt-1 text-sm text-gray-500">
            {SITE_TAGLINE} &copy; {year} {SITE_NAME}™. All rights reserved.
          </p>
        </div>
        <nav className="flex gap-6 text-sm text-gray-500">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-indigo-600">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
