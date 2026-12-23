"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import { NAV_LINKS, SITE_NAME } from "@/config/site";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { ICON_BUTTON } from "@/lib/ui";

// On desktop these links are icons with a count; the rest are text tabs
const ICON_LINKS = {
  "/wishlist": "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z",
  "/cart": "M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z",
};
const TEXT_LINKS = NAV_LINKS.filter((link) => !ICON_LINKS[link.href]);
const ICON_NAV_LINKS = NAV_LINKS.filter((link) => ICON_LINKS[link.href]);

// authControls is rendered on the server (it reads the session cookie)
// and passed in, so this client component never touches the cookie.
export default function Header({ authControls }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close the mobile menu when a link in it is clicked. Not on buttons: the avatar
  // button opens the account menu inside it, and closing would remove that menu
  // (and the Log out form) before it could be used.
  function closeMenuOnSelect(event) {
    if (event.target.closest("a")) setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label={`${SITE_NAME} home`} className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop: text links as tabs in a pill */}
        <nav aria-label="Main" className="hidden rounded-full bg-gray-100 p-1 md:block">
          <ul className="flex">
            <WithPathname>
              {(pathname) =>
                TEXT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href, pathname) ? "page" : undefined}
                      className="block rounded-full px-5 py-1.5 text-sm font-medium text-gray-600 transition hover:text-gray-900 aria-[current=page]:bg-white aria-[current=page]:text-indigo-600 aria-[current=page]:shadow-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))
              }
            </WithPathname>
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-1 md:flex">
            <WithPathname>
              {(pathname) => ICON_NAV_LINKS.map((link) => <IconLink key={link.href} link={link} pathname={pathname} />)}
            </WithPathname>
          </div>
          <div className="hidden md:block">{authControls}</div>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className={`${ICON_BUTTON} md:hidden`}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <MenuIcon isOpen={isMenuOpen} />
          </button>
        </div>
      </div>

      {/* Mobile navigation: every link as a row, plus currency and account */}
      {isMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          onClick={closeMenuOnSelect}
          className="space-y-1 border-t border-gray-200 px-4 py-3 md:hidden"
        >
          <WithPathname>
            {(pathname) =>
              NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href, pathname) ? "page" : undefined}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100 aria-[current=page]:bg-indigo-50 aria-[current=page]:text-indigo-600"
                >
                  {link.label}
                  <CountBadge href={link.href} inline />
                </Link>
              ))
            }
          </WithPathname>
          <div className="flex justify-end px-3 pt-3">{authControls}</div>
        </nav>
      )}
    </header>
  );
}

function isActive(href, pathname) {
  return href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href));
}

// usePathname() has to wait for the URL on pages like /orders/[id], so it sits
// inside <Suspense>. Until it's ready, links render without the active style.
function WithPathname({ children }) {
  return (
    <Suspense fallback={children(null)}>
      <PathnameReader>{children}</PathnameReader>
    </Suspense>
  );
}

function PathnameReader({ children }) {
  return children(usePathname());
}

function IconLink({ link, pathname }) {
  return (
    <Link
      href={link.href}
      aria-current={isActive(link.href, pathname) ? "page" : undefined}
      aria-label={link.label}
      title={link.label}
      className={ICON_BUTTON}
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d={ICON_LINKS[link.href]} />
      </svg>
      <CountBadge href={link.href} />
    </Link>
  );
}

// Item counts for the cart and wishlist (both live in the browser)
function CountBadge({ href, inline = false }) {
  const { totalItems } = useCart();
  const { count: wishlistCount } = useWishlist();
  const count = { "/cart": totalItems, "/wishlist": wishlistCount }[href] ?? 0;
  if (count === 0) return null;

  return (
    <span
      className={`rounded-full bg-indigo-600 px-1.5 text-xs font-semibold leading-5 text-white ${
        inline ? "" : "absolute -right-0.5 -top-0.5 min-w-5 text-center ring-2 ring-white"
      }`}
    >
      {count}
      <span className="sr-only"> {count === 1 ? "item" : "items"}</span>
    </span>
  );
}

function MenuIcon({ isOpen }) {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
      />
    </svg>
  );
}
