"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatDateTime } from "@/lib/dates";
import { ICON_BUTTON } from "@/lib/ui";
import { STATUS_LABELS } from "@/lib/orderStatus";

// GET loads the notifications, PATCH marks them all as read. Returns null on failure
// (offline, logged out), so the bell keeps showing what it has.
async function requestNotifications(method = "GET") {
  try {
    const res = await fetch("/api/notifications", { method });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// Bell with the unread count. Opening it marks everything as read.
// Refreshes when the tab gets focus, so status changes show up without a reload.
export default function NotificationBell() {
  const [data, setData] = useState({ notifications: [], unreadCount: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  async function load(method) {
    const next = await requestNotifications(method);
    if (next) setData(next);
  }

  useEffect(() => {
    let isActive = true;
    const refresh = () =>
      requestNotifications().then((next) => {
        if (isActive && next) setData(next);
      });

    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      isActive = false;
      window.removeEventListener("focus", refresh);
    };
  }, []);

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

  function toggle() {
    const opening = !isOpen;
    setIsOpen(opening);
    if (opening && data.unreadCount > 0) load("PATCH");
  }

  const { notifications, unreadCount } = data;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className={ICON_BUTTON}
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0a3 3 0 11-6 0m6 0H9"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-xs font-semibold leading-5 text-white ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-gray-200 bg-white shadow-lg">
          <p className="border-b border-gray-200 px-4 py-2 text-sm font-semibold text-gray-900">Notifications</p>
          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-gray-500">No notifications yet.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
              {notifications.map((n) => (
                <li key={n.id}>
                  <Link
                    href={`/orders/${n.orderId}`}
                    onClick={() => setIsOpen(false)}
                    className={`block px-4 py-3 text-sm hover:bg-gray-50 ${n.read ? "" : "bg-indigo-50"}`}
                  >
                    <span className="text-gray-900">
                      Order #{n.orderId} is now <strong>{STATUS_LABELS[n.status]?.toLowerCase() ?? n.status}</strong>
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">{formatDateTime(n.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
