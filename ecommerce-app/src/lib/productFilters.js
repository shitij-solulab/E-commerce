// Shared by the products page (server) and the filters (client):
// converts between the URL (?category=&q=&sort=&min=&max=&page=) and filter values.

function toPrice(value) {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function toPage(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 ? number : 1;
}

export function parseFilters(searchParams, { categories, sortValues }) {
  const { category = "", q = "", sort = "", min = "", max = "", page = "" } = searchParams;
  return {
    // Unknown values in the URL are ignored instead of breaking the page
    category: categories.includes(category) ? category : "",
    query: q,
    sort: sortValues.includes(sort) ? sort : "",
    minPrice: toPrice(min),
    maxPrice: toPrice(max),
    page: toPage(page),
  };
}

// Returns "/products?.." with the given changes applied, leaving out empty values.
// Any filter change goes back to page 1, unless the change is the page itself.
export function buildProductsUrl(filters, changes = {}) {
  const next = { ...filters, page: 1, ...changes };
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.query) params.set("q", next.query);
  if (next.sort) params.set("sort", next.sort);
  if (next.minPrice !== null && next.minPrice !== undefined) params.set("min", next.minPrice);
  if (next.maxPrice !== null && next.maxPrice !== undefined) params.set("max", next.maxPrice);
  if (next.page > 1) params.set("page", next.page);
  const search = params.toString();
  return search ? `/products?${search}` : "/products";
}
