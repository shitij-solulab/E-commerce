const priceFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateTimeFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export const formatPrice = (amount) => priceFormatter.format(amount);
export const formatDateTime = (iso) => dateTimeFormatter.format(new Date(iso));
