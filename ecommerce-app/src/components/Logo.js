import { SITE_NAME } from "@/config/site";

// The ShopEase brand mark: a shopping bag with a check (easy, done).
// Works in Server and Client Components (no hooks).
export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#818cf8" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#logo-gradient)" />
      {/* bag handle */}
      <path d="M15 15v-2.5a5 5 0 0 1 10 0V15" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      {/* bag */}
      <rect x="10" y="15" width="20" height="16" rx="3.5" fill="#fff" />
      {/* check */}
      <path
        d="M15.5 23.2l3 3 6-6"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Mark + wordmark. tone="light" for dark backgrounds.
export default function Logo({ tone = "dark", className = "" }) {
  const [first, second] = [SITE_NAME.slice(0, 4), SITE_NAME.slice(4)]; // "Shop" + "Ease"
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-extrabold tracking-tight ${className}`}>
      <LogoMark />
      <span>
        <span className={tone === "light" ? "text-white" : "text-gray-900"}>{first}</span>
        <span className={tone === "light" ? "text-indigo-300" : "text-indigo-600"}>{second}</span>
      </span>
    </span>
  );
}
