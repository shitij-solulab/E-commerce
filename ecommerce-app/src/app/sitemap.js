import { SITE_URL } from "@/config/site";
import { getProducts } from "@/lib/products";

// Served at /sitemap.xml so search engines can find every page.
// Login-only pages (cart, checkout, ...) are left out on purpose.
export default async function sitemap() {
  const products = await getProducts();

  const pages = ["", "/products"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "daily",
    priority: path === "" ? 1 : 0.9,
  }));

  const productPages = products.map((product) => ({
    url: `${SITE_URL}/products/${product.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...pages, ...productPages];
}
