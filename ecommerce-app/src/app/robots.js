import { PROTECTED_ROUTES, SITE_URL } from "@/config/site";

// Served at /robots.txt
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private pages and the login page have nothing for search engines
      disallow: [...PROTECTED_ROUTES, "/login"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
