"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const ITEM = "block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600";

// Avatar button with a dropdown: profile, orders and log out.
// logoutAction is a Server Action passed in from AuthControls.
export default function UserMenu({ username, logoutAction }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e) => !containerRef.current?.contains(e.target) && setIsOpen(false);
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={`Account menu for ${username}`}
        className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold uppercase text-white ring-2 ring-white transition hover:ring-indigo-200"
      >
        {username[0]}
      </button>

      {isOpen && (
        // Clicking a link closes the menu. Not the Log out button: closing would remove
        // its form before the browser submits it, and the logout would never run.
        <div
          onClick={(e) => e.target.closest("a") && setIsOpen(false)}
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
        >
          <p className="border-b border-gray-100 px-4 py-3 text-sm">
            <span className="block text-gray-500">Signed in as</span>
            <span className="font-semibold text-gray-900">{username}</span>
          </p>
          <Link href="/profile" className={ITEM}>
            My profile
          </Link>
          <Link href="/orders" className={ITEM}>
            My orders
          </Link>
          <Link href="/wishlist" className={ITEM}>
            Wishlist
          </Link>
          <form action={logoutAction} className="border-t border-gray-100">
            <button type="submit" className={`${ITEM} text-red-600 hover:text-red-700`}>
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
