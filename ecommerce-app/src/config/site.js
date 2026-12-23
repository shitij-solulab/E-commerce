export const SITE_NAME = "ShopEase";

export const SITE_TAGLINE = "Shop easy. Live easy.";

export const SITE_DESCRIPTION = "Shop quality products at great prices.";

// Used for absolute URLs in the sitemap and social previews.
// Set NEXT_PUBLIC_SITE_URL in production (e.g. https://shopease.com).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const API_BASE_URL = "https://fakestoreapi.com";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Cart" },
  { href: "/orders", label: "Orders" },
];

// Products shown per page on /products
export const PRODUCTS_PER_PAGE = 8;

export const SORT_OPTIONS = [
  { value: "", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "name", label: "Name: A to Z" },
];

// Name of the cookie that stores the login token
export const SESSION_COOKIE = "session";

// Pages that require login (each also covers its sub-pages)
export const PROTECTED_ROUTES = ["/cart", "/checkout", "/wishlist", "/profile", "/orders"];

