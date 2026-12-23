"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/config";

const linkClass =
  "block rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white aria-[current=page]:bg-gray-800 aria-[current=page]:text-white";

// usePathname() waits for the URL, so it sits inside <Suspense>
export default function AdminNav() {
  return (
    <Suspense fallback={<NavList pathname={null} />}>
      <NavWithPathname />
    </Suspense>
  );
}

function NavWithPathname() {
  return <NavList pathname={usePathname()} />;
}

function NavList({ pathname }) {
  return (
    <ul className="space-y-1">
      {NAV_LINKS.map((link) => (
        <li key={link.href}>
          <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={linkClass}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
