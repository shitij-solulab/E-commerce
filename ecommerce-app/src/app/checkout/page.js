import { Suspense } from "react";
import CheckoutForm from "@/components/CheckoutForm";
import { requireSession } from "@/lib/session";
import { getAddresses } from "@/lib/addresses";
import { getProfile } from "@/lib/profiles";

export const metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-xl bg-gray-100" />}>
        <ProtectedCheckout />
      </Suspense>
    </div>
  );
}

async function ProtectedCheckout() {
  const session = await requireSession("/checkout");
  const [profile, addresses] = await Promise.all([getProfile(session.userId), getAddresses(session.userId)]);

  // Pre-fill the form with the user's saved details, using their default address if they have one
  const defaultAddress = addresses.find((address) => address.isDefault);
  const defaults = defaultAddress ? { ...profile, ...pickAddress(defaultAddress) } : profile;

  return <CheckoutForm defaults={defaults} addresses={addresses} defaultAddressId={defaultAddress?.id} />;
}

function pickAddress({ street, city, zipcode }) {
  return { street, city, zipcode };
}
