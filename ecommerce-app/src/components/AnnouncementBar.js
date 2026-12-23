import Link from "next/link";
import CurrencySelect from "@/components/CurrencySelect";
import ThemeToggle from "@/components/ThemeToggle";
import { findCoupon } from "@/lib/coupons";

const CODE = "WELCOME15"; // a real coupon, see lib/coupons.js

// Thin strip above the header: the welcome offer, plus the site settings
// (currency and theme), which don't need space in the main header.
export default function AnnouncementBar() {
  const coupon = findCoupon(CODE);

  return (
    <div className="bg-indigo-950 text-xs text-white/80 sm:text-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
        {/* Keeps the offer centered on wide screens */}
        <span className="hidden w-24 lg:block" aria-hidden="true" />
        <p className="truncate">
          {coupon && (
            <>
              <span className="hidden sm:inline">✨ New here? </span>
              <span className="font-semibold text-white">{coupon.description}</span> with code{" "}
              <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono font-semibold tracking-wider text-white">
                {coupon.code}
              </span>
              <Link href="/products" className="ml-3 hidden font-semibold text-white underline underline-offset-4 hover:text-white/80 md:inline">
                Shop now
              </Link>
            </>
          )}
        </p>
        <div className="flex w-24 shrink-0 items-center justify-end gap-1">
          <CurrencySelect onDark />
          <ThemeToggle onDark />
        </div>
      </div>
    </div>
  );
}
