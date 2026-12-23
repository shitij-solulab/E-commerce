import { Suspense } from "react";
import { Geist } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnnouncementBar from "@/components/AnnouncementBar";
import AuthControls from "@/components/AuthControls";
import CompareBar from "@/components/CompareBar";
import StoreHydrator from "@/components/StoreHydrator";
import { themeInitScript } from "@/components/ThemeToggle";
import Toaster from "@/components/Toaster";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata = {
  // Lets pages use relative URLs for social preview images
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website" },
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: browser extensions often add attributes
    // to <html>/<body>; this only silences warnings on these two tags.
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets the "dark" class before the first paint (see ThemeToggle) */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans" suppressHydrationWarning>
        {/* Lets keyboard users jump past the navigation */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-medium focus:text-indigo-700 focus:shadow-lg"
        >
          Skip to main content
        </a>
        <AnnouncementBar />
        <Header
          authControls={
            // Reads the session cookie, so it streams in after the static shell
            <Suspense fallback={<div className="h-10 w-28" />}>
              <AuthControls />
            </Suspense>
          }
        />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <StoreHydrator />
        <Toaster />
        {/* Reads the URL (usePathname), so it may wait for request time */}
        <Suspense fallback={null}>
          <CompareBar />
        </Suspense>
      </body>
    </html>
  );
}
