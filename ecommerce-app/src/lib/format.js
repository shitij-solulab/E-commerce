// Fake Store prices are in USD. Other currencies are for display only, using a
// fixed rate (no exchange-rate API); orders are always charged in USD.
export const CURRENCIES = {
  USD: { label: "USD ($)", locale: "en-US", rate: 1 },
  INR: { label: "INR (₹)", locale: "en-IN", rate: 83 },
};

export const DEFAULT_CURRENCY = "USD";

const formatters = Object.fromEntries(
  Object.entries(CURRENCIES).map(([code, { locale }]) => [
    code,
    new Intl.NumberFormat(locale, { style: "currency", currency: code }),
  ])
);

// amount is in USD
export function formatPrice(amount, currency = DEFAULT_CURRENCY) {
  const code = CURRENCIES[currency] ? currency : DEFAULT_CURRENCY;
  return formatters[code].format(amount * CURRENCIES[code].rate);
}
