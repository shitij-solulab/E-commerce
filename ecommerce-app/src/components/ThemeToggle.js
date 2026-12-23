"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ICON_BUTTON } from "@/lib/ui";

export const THEME_STORAGE_KEY = "theme";

// Runs in <head> before the page paints, so a dark-mode user never sees a white flash.
// Uses the saved choice, or the system setting when nothing is saved.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

// The "dark" class on <html> is the single source of truth
function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
const getIsDark = () => document.documentElement.classList.contains("dark");
const getServerIsDark = () => false; // the server can't know; the client corrects it right away

// onDark: styled for the dark announcement bar
export default function ThemeToggle({ onDark = false }) {
  const isDark = useSyncExternalStore(subscribe, getIsDark, getServerIsDark);

  // Follow system changes, unless the user picked a theme themselves
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    function handleChange(event) {
      if (!localStorage.getItem(THEME_STORAGE_KEY)) {
        document.documentElement.classList.toggle("dark", event.matches);
      }
    }
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  function toggle() {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={onDark ? "rounded p-1 text-white/80 hover:text-white" : ICON_BUTTON}
    >
      <svg className={onDark ? "h-4 w-4" : "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        {isDark ? (
          // Sun
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
          />
        ) : (
          // Moon
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
          />
        )}
      </svg>
    </button>
  );
}
