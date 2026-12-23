// Rules for products added by the admin
export const PRODUCT_FIELDS = {
  title: { label: "Title", minLength: 3, maxLength: 100 },
  description: { label: "Description", minLength: 10, maxLength: 1000 },
};
export const PRICE_RANGE = { min: 0.01, max: 10000 };

// getValue(name) returns a raw form value. categories: the allowed category names.
// Returns { values, errors }.
export function validateProduct(getValue, categories) {
  const values = {};
  const errors = {};

  for (const [name, rule] of Object.entries(PRODUCT_FIELDS)) {
    const value = String(getValue(name) ?? "").trim();
    values[name] = value;
    if (value.length < rule.minLength) errors[name] = `${rule.label} must be at least ${rule.minLength} characters.`;
    else if (value.length > rule.maxLength) errors[name] = `${rule.label} must be at most ${rule.maxLength} characters.`;
  }

  const price = Number(getValue("price"));
  values.price = Math.round(price * 100) / 100; // whole cents
  if (!Number.isFinite(price) || price < PRICE_RANGE.min || price > PRICE_RANGE.max) {
    errors.price = `Price must be between $${PRICE_RANGE.min} and $${PRICE_RANGE.max}.`;
  }

  values.category = String(getValue("category") ?? "");
  if (!categories.includes(values.category)) errors.category = "Please pick a category.";

  return { values, errors };
}
