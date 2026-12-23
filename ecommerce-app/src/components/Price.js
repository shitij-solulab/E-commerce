"use client";

import { useCurrency } from "@/hooks/useCurrency";
import { formatPrice } from "@/lib/format";

// Shows a USD amount in the currency the user picked.
// Server Components use this too, since only the browser knows the choice.
export default function Price({ amount }) {
  const currency = useCurrency();
  return formatPrice(amount, currency);
}
